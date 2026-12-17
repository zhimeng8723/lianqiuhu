import{fetchAsset as K0}from"../../../packed-files.js";(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))n(r);new MutationObserver(r=>{for(const s of r)if(s.type==="childList")for(const o of s.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function t(r){const s={};return r.integrity&&(s.integrity=r.integrity),r.referrerPolicy&&(s.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?s.credentials="include":r.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(r){if(r.ep)return;r.ep=!0;const s=t(r);fetch(r.href,s)}})();/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Kr="180",J0=0,jd=1,Q0=2,id=1,ev=2,Wi=3,pi=0,yn=1,vt=2,br=0,Fs=1,Yd=2,Zd=3,Kd=4,tv=5,Xr=100,nv=101,iv=102,rv=103,sv=104,ov=200,av=201,lv=202,cv=203,Hu=204,Gu=205,uv=206,hv=207,dv=208,fv=209,pv=210,mv=211,gv=212,vv=213,_v=214,Wu=0,Xu=1,qu=2,Gs=3,$u=4,ju=5,Yu=6,Zu=7,Vm=0,xv=1,yv=2,Ki=0,Mv=1,Sv=2,wv=3,bv=4,Tv=5,Ev=6,Av=7,Jd="attached",Rv="detached",Hm=300,Ws=301,Xs=302,Ku=303,Ju=304,oc=306,qs=1e3,vr=1001,Nl=1002,cn=1003,Gm=1004,zo=1005,Pn=1006,ml=1007,Ti=1008,mi=1009,Wm=1010,Xm=1011,ta=1012,rd=1013,Ar=1014,fi=1015,lo=1016,sd=1017,od=1018,na=1020,qm=35902,$m=35899,jm=1021,Ym=1022,Hn=1023,$s=1026,ia=1027,ad=1028,ld=1029,Zm=1030,cd=1031,ud=1033,gl=33776,vl=33777,_l=33778,xl=33779,Qu=35840,eh=35841,th=35842,nh=35843,ih=36196,rh=37492,sh=37496,oh=37808,ah=37809,lh=37810,ch=37811,uh=37812,hh=37813,dh=37814,fh=37815,ph=37816,mh=37817,gh=37818,vh=37819,_h=37820,xh=37821,yh=36492,Mh=36494,Sh=36495,wh=36283,bh=36284,Th=36285,Eh=36286,Km=2200,Cv=2201,Pv=2202,ra=2300,sa=2301,Sc=2302,Ds=2400,Ns=2401,Ul=2402,hd=2500,Iv=2501,Lv=0,Jm=1,Ah=2,Dv=3200,Nv=3201,ac=0,Uv=1,qi="",en="srgb",In="srgb-linear",Ol="linear",Vt="srgb",is=7680,Qd=519,Ov=512,Fv=513,Bv=514,Qm=515,kv=516,zv=517,Vv=518,Hv=519,Rh=35044,Ch=35048,ef="300 es",Ei=2e3,Fl=2001;class es{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const r=n[e];if(r!==void 0){const s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const r=n.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,e);e.target=null}}}const Mn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let tf=1234567;const $o=Math.PI/180,js=180/Math.PI;function ii(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Mn[i&255]+Mn[i>>8&255]+Mn[i>>16&255]+Mn[i>>24&255]+"-"+Mn[e&255]+Mn[e>>8&255]+"-"+Mn[e>>16&15|64]+Mn[e>>24&255]+"-"+Mn[t&63|128]+Mn[t>>8&255]+"-"+Mn[t>>16&255]+Mn[t>>24&255]+Mn[n&255]+Mn[n>>8&255]+Mn[n>>16&255]+Mn[n>>24&255]).toLowerCase()}function mt(i,e,t){return Math.max(e,Math.min(t,i))}function dd(i,e){return(i%e+e)%e}function Gv(i,e,t,n,r){return n+(i-e)*(r-n)/(t-e)}function Wv(i,e,t){return i!==e?(t-i)/(e-i):0}function jo(i,e,t){return(1-t)*i+t*e}function Xv(i,e,t,n){return jo(i,e,1-Math.exp(-t*n))}function qv(i,e=1){return e-Math.abs(dd(i,e*2)-e)}function $v(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function jv(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Yv(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Zv(i,e){return i+Math.random()*(e-i)}function Kv(i){return i*(.5-Math.random())}function Jv(i){i!==void 0&&(tf=i);let e=tf+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Qv(i){return i*$o}function e_(i){return i*js}function t_(i){return(i&i-1)===0&&i!==0}function n_(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function i_(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function r_(i,e,t,n,r){const s=Math.cos,o=Math.sin,a=s(t/2),l=o(t/2),c=s((e+n)/2),u=o((e+n)/2),h=s((e-n)/2),d=o((e-n)/2),f=s((n-e)/2),m=o((n-e)/2);switch(r){case"XYX":i.set(a*u,l*h,l*d,a*c);break;case"YZY":i.set(l*d,a*u,l*h,a*c);break;case"ZXZ":i.set(l*h,l*d,a*u,a*c);break;case"XZX":i.set(a*u,l*m,l*f,a*c);break;case"YXY":i.set(l*f,a*u,l*m,a*c);break;case"ZYZ":i.set(l*m,l*f,a*u,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function di(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Bt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const bt={DEG2RAD:$o,RAD2DEG:js,generateUUID:ii,clamp:mt,euclideanModulo:dd,mapLinear:Gv,inverseLerp:Wv,lerp:jo,damp:Xv,pingpong:qv,smoothstep:$v,smootherstep:jv,randInt:Yv,randFloat:Zv,randFloatSpread:Kv,seededRandom:Jv,degToRad:Qv,radToDeg:e_,isPowerOfTwo:t_,ceilPowerOfTwo:n_,floorPowerOfTwo:i_,setQuaternionFromProperEuler:r_,normalize:Bt,denormalize:di};class me{constructor(e=0,t=0){me.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=mt(this.x,e.x,t.x),this.y=mt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=mt(this.x,e,t),this.y=mt(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(mt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(mt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),r=Math.sin(t),s=this.x-e.x,o=this.y-e.y;return this.x=s*n-o*r+e.x,this.y=s*r+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Je{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,s,o,a){let l=n[r+0],c=n[r+1],u=n[r+2],h=n[r+3];const d=s[o+0],f=s[o+1],m=s[o+2],v=s[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h;return}if(a===1){e[t+0]=d,e[t+1]=f,e[t+2]=m,e[t+3]=v;return}if(h!==v||l!==d||c!==f||u!==m){let g=1-a;const p=l*d+c*f+u*m+h*v,M=p>=0?1:-1,y=1-p*p;if(y>Number.EPSILON){const A=Math.sqrt(y),E=Math.atan2(A,p*M);g=Math.sin(g*E)/A,a=Math.sin(a*E)/A}const _=a*M;if(l=l*g+d*_,c=c*g+f*_,u=u*g+m*_,h=h*g+v*_,g===1-a){const A=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=A,c*=A,u*=A,h*=A}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,r,s,o){const a=n[r],l=n[r+1],c=n[r+2],u=n[r+3],h=s[o],d=s[o+1],f=s[o+2],m=s[o+3];return e[t]=a*m+u*h+l*f-c*d,e[t+1]=l*m+u*d+c*h-a*f,e[t+2]=c*m+u*f+a*d-l*h,e[t+3]=u*m-a*h-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,r=e._y,s=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),u=a(r/2),h=a(s/2),d=l(n/2),f=l(r/2),m=l(s/2);switch(o){case"XYZ":this._x=d*u*h+c*f*m,this._y=c*f*h-d*u*m,this._z=c*u*m+d*f*h,this._w=c*u*h-d*f*m;break;case"YXZ":this._x=d*u*h+c*f*m,this._y=c*f*h-d*u*m,this._z=c*u*m-d*f*h,this._w=c*u*h+d*f*m;break;case"ZXY":this._x=d*u*h-c*f*m,this._y=c*f*h+d*u*m,this._z=c*u*m+d*f*h,this._w=c*u*h-d*f*m;break;case"ZYX":this._x=d*u*h-c*f*m,this._y=c*f*h+d*u*m,this._z=c*u*m-d*f*h,this._w=c*u*h+d*f*m;break;case"YZX":this._x=d*u*h+c*f*m,this._y=c*f*h+d*u*m,this._z=c*u*m-d*f*h,this._w=c*u*h-d*f*m;break;case"XZY":this._x=d*u*h-c*f*m,this._y=c*f*h-d*u*m,this._z=c*u*m+d*f*h,this._w=c*u*h+d*f*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],r=t[4],s=t[8],o=t[1],a=t[5],l=t[9],c=t[2],u=t[6],h=t[10],d=n+a+h;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-l)*f,this._y=(s-c)*f,this._z=(o-r)*f}else if(n>a&&n>h){const f=2*Math.sqrt(1+n-a-h);this._w=(u-l)/f,this._x=.25*f,this._y=(r+o)/f,this._z=(s+c)/f}else if(a>h){const f=2*Math.sqrt(1+a-n-h);this._w=(s-c)/f,this._x=(r+o)/f,this._y=.25*f,this._z=(l+u)/f}else{const f=2*Math.sqrt(1+h-n-a);this._w=(o-r)/f,this._x=(s+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(mt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,r=e._y,s=e._z,o=e._w,a=t._x,l=t._y,c=t._z,u=t._w;return this._x=n*u+o*a+r*c-s*l,this._y=r*u+o*l+s*a-n*c,this._z=s*u+o*c+n*l-r*a,this._w=o*u-n*a-r*l-s*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,r=this._y,s=this._z,o=this._w;let a=o*e._w+n*e._x+r*e._y+s*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=r,this._z=s,this;const l=1-a*a;if(l<=Number.EPSILON){const f=1-t;return this._w=f*o+t*this._w,this._x=f*n+t*this._x,this._y=f*r+t*this._y,this._z=f*s+t*this._z,this.normalize(),this}const c=Math.sqrt(l),u=Math.atan2(c,a),h=Math.sin((1-t)*u)/c,d=Math.sin(t*u)/c;return this._w=o*h+this._w*d,this._x=n*h+this._x*d,this._y=r*h+this._y*d,this._z=s*h+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class C{constructor(e=0,t=0,n=0){C.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(nf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(nf.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*r,this.y=s[1]*t+s[4]*n+s[7]*r,this.z=s[2]*t+s[5]*n+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,r=this.z,s=e.elements,o=1/(s[3]*t+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*r+s[12])*o,this.y=(s[1]*t+s[5]*n+s[9]*r+s[13])*o,this.z=(s[2]*t+s[6]*n+s[10]*r+s[14])*o,this}applyQuaternion(e){const t=this.x,n=this.y,r=this.z,s=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*r-a*n),u=2*(a*t-s*r),h=2*(s*n-o*t);return this.x=t+l*c+o*h-a*u,this.y=n+l*u+a*c-s*h,this.z=r+l*h+s*u-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*r,this.y=s[1]*t+s[5]*n+s[9]*r,this.z=s[2]*t+s[6]*n+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=mt(this.x,e.x,t.x),this.y=mt(this.y,e.y,t.y),this.z=mt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=mt(this.x,e,t),this.y=mt(this.y,e,t),this.z=mt(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(mt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,r=e.y,s=e.z,o=t.x,a=t.y,l=t.z;return this.x=r*l-s*a,this.y=s*o-n*l,this.z=n*a-r*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return wc.copy(this).projectOnVector(e),this.sub(wc)}reflect(e){return this.sub(wc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(mt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const wc=new C,nf=new Je;class st{constructor(e,t,n,r,s,o,a,l,c){st.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,o,a,l,c)}set(e,t,n,r,s,o,a,l,c){const u=this.elements;return u[0]=e,u[1]=r,u[2]=a,u[3]=t,u[4]=s,u[5]=l,u[6]=n,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,r=t.elements,s=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],u=n[4],h=n[7],d=n[2],f=n[5],m=n[8],v=r[0],g=r[3],p=r[6],M=r[1],y=r[4],_=r[7],A=r[2],E=r[5],w=r[8];return s[0]=o*v+a*M+l*A,s[3]=o*g+a*y+l*E,s[6]=o*p+a*_+l*w,s[1]=c*v+u*M+h*A,s[4]=c*g+u*y+h*E,s[7]=c*p+u*_+h*w,s[2]=d*v+f*M+m*A,s[5]=d*g+f*y+m*E,s[8]=d*p+f*_+m*w,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8];return t*o*u-t*a*c-n*s*u+n*a*l+r*s*c-r*o*l}invert(){const e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],h=u*o-a*c,d=a*l-u*s,f=c*s-o*l,m=t*h+n*d+r*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/m;return e[0]=h*v,e[1]=(r*c-u*n)*v,e[2]=(a*n-r*o)*v,e[3]=d*v,e[4]=(u*t-r*l)*v,e[5]=(r*s-a*t)*v,e[6]=f*v,e[7]=(n*l-c*t)*v,e[8]=(o*t-n*s)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,s,o,a){const l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-r*c,r*l,-r*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(bc.makeScale(e,t)),this}rotate(e){return this.premultiply(bc.makeRotation(-e)),this}translate(e,t){return this.premultiply(bc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let r=0;r<9;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const bc=new st;function eg(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function oa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function s_(){const i=oa("canvas");return i.style.display="block",i}const rf={};function aa(i){i in rf||(rf[i]=!0,console.warn(i))}function o_(i,e,t){return new Promise(function(n,r){function s(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:r();break;case i.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}const sf=new st().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),of=new st().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function a_(){const i={enabled:!0,workingColorSpace:In,spaces:{},convert:function(r,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===Vt&&(r.r=Ji(r.r),r.g=Ji(r.g),r.b=Ji(r.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Vt&&(r.r=Bs(r.r),r.g=Bs(r.g),r.b=Bs(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===qi?Ol:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,o){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,s){return aa("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(r,s)},toWorkingColorSpace:function(r,s){return aa("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(r,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[In]:{primaries:e,whitePoint:n,transfer:Ol,toXYZ:sf,fromXYZ:of,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:en},outputColorSpaceConfig:{drawingBufferColorSpace:en}},[en]:{primaries:e,whitePoint:n,transfer:Vt,toXYZ:sf,fromXYZ:of,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:en}}}),i}const wt=a_();function Ji(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Bs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let rs;class l_{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{rs===void 0&&(rs=oa("canvas")),rs.width=e.width,rs.height=e.height;const r=rs.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),n=rs}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=oa("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const r=n.getImageData(0,0,e.width,e.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=Ji(s[o]/255)*255;return n.putImageData(r,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ji(t[n]/255)*255):t[n]=Ji(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let c_=0;class fd{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:c_++}),this.uuid=ii(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(Tc(r[o].image)):s.push(Tc(r[o]))}else s=Tc(r);n.url=s}return t||(e.images[this.uuid]=n),n}}function Tc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?l_.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let u_=0;const Ec=new C;class dn extends es{constructor(e=dn.DEFAULT_IMAGE,t=dn.DEFAULT_MAPPING,n=vr,r=vr,s=Pn,o=Ti,a=Hn,l=mi,c=dn.DEFAULT_ANISOTROPY,u=qi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:u_++}),this.uuid=ii(),this.name="",this.source=new fd(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new me(0,0),this.repeat=new me(1,1),this.center=new me(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new st,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Ec).x}get height(){return this.source.getSize(Ec).y}get depth(){return this.source.getSize(Ec).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Hm)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case qs:e.x=e.x-Math.floor(e.x);break;case vr:e.x=e.x<0?0:1;break;case Nl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case qs:e.y=e.y-Math.floor(e.y);break;case vr:e.y=e.y<0?0:1;break;case Nl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}dn.DEFAULT_IMAGE=null;dn.DEFAULT_MAPPING=Hm;dn.DEFAULT_ANISOTROPY=1;class Nt{constructor(e=0,t=0,n=0,r=1){Nt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,r=this.z,s=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*r+o[12]*s,this.y=o[1]*t+o[5]*n+o[9]*r+o[13]*s,this.z=o[2]*t+o[6]*n+o[10]*r+o[14]*s,this.w=o[3]*t+o[7]*n+o[11]*r+o[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,s;const l=e.elements,c=l[0],u=l[4],h=l[8],d=l[1],f=l[5],m=l[9],v=l[2],g=l[6],p=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-v)<.01&&Math.abs(m-g)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+v)<.1&&Math.abs(m+g)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const y=(c+1)/2,_=(f+1)/2,A=(p+1)/2,E=(u+d)/4,w=(h+v)/4,P=(m+g)/4;return y>_&&y>A?y<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(y),r=E/n,s=w/n):_>A?_<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(_),n=E/r,s=P/r):A<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(A),n=w/s,r=P/s),this.set(n,r,s,t),this}let M=Math.sqrt((g-m)*(g-m)+(h-v)*(h-v)+(d-u)*(d-u));return Math.abs(M)<.001&&(M=1),this.x=(g-m)/M,this.y=(h-v)/M,this.z=(d-u)/M,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=mt(this.x,e.x,t.x),this.y=mt(this.y,e.y,t.y),this.z=mt(this.z,e.z,t.z),this.w=mt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=mt(this.x,e,t),this.y=mt(this.y,e,t),this.z=mt(this.z,e,t),this.w=mt(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(mt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class h_ extends es{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Pn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Nt(0,0,e,t),this.scissorTest=!1,this.viewport=new Nt(0,0,e,t);const r={width:e,height:t,depth:n.depth},s=new dn(r);this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:Pn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isArrayTexture=this.textures[r].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const r=Object.assign({},e.textures[t].image);this.textures[t].source=new fd(r)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ri extends h_{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class tg extends dn{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=cn,this.minFilter=cn,this.wrapR=vr,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class d_ extends dn{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=cn,this.minFilter=cn,this.wrapR=vr,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ii{constructor(e=new C(1/0,1/0,1/0),t=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(li.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(li.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=li.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,li):li.fromBufferAttribute(s,o),li.applyMatrix4(e.matrixWorld),this.expandByPoint(li);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ta.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ta.copy(n.boundingBox)),Ta.applyMatrix4(e.matrixWorld),this.union(Ta)}const r=e.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,li),li.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Mo),Ea.subVectors(this.max,Mo),ss.subVectors(e.a,Mo),os.subVectors(e.b,Mo),as.subVectors(e.c,Mo),sr.subVectors(os,ss),or.subVectors(as,os),Lr.subVectors(ss,as);let t=[0,-sr.z,sr.y,0,-or.z,or.y,0,-Lr.z,Lr.y,sr.z,0,-sr.x,or.z,0,-or.x,Lr.z,0,-Lr.x,-sr.y,sr.x,0,-or.y,or.x,0,-Lr.y,Lr.x,0];return!Ac(t,ss,os,as,Ea)||(t=[1,0,0,0,1,0,0,0,1],!Ac(t,ss,os,as,Ea))?!1:(Aa.crossVectors(sr,or),t=[Aa.x,Aa.y,Aa.z],Ac(t,ss,os,as,Ea))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,li).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(li).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Fi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Fi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Fi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Fi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Fi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Fi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Fi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Fi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Fi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const Fi=[new C,new C,new C,new C,new C,new C,new C,new C],li=new C,Ta=new Ii,ss=new C,os=new C,as=new C,sr=new C,or=new C,Lr=new C,Mo=new C,Ea=new C,Aa=new C,Dr=new C;function Ac(i,e,t,n,r){for(let s=0,o=i.length-3;s<=o;s+=3){Dr.fromArray(i,s);const a=r.x*Math.abs(Dr.x)+r.y*Math.abs(Dr.y)+r.z*Math.abs(Dr.z),l=e.dot(Dr),c=t.dot(Dr),u=n.dot(Dr);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}const f_=new Ii,So=new C,Rc=new C;class Li{constructor(e=new C,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):f_.setFromPoints(e).getCenter(n);let r=0;for(let s=0,o=e.length;s<o;s++)r=Math.max(r,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;So.subVectors(e,this.center);const t=So.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),r=(n-this.radius)*.5;this.center.addScaledVector(So,r/n),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Rc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(So.copy(e.center).add(Rc)),this.expandByPoint(So.copy(e.center).sub(Rc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}const Bi=new C,Cc=new C,Ra=new C,ar=new C,Pc=new C,Ca=new C,Ic=new C;class va{constructor(e=new C,t=new C(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Bi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Bi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Bi.copy(this.origin).addScaledVector(this.direction,t),Bi.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Cc.copy(e).add(t).multiplyScalar(.5),Ra.copy(t).sub(e).normalize(),ar.copy(this.origin).sub(Cc);const s=e.distanceTo(t)*.5,o=-this.direction.dot(Ra),a=ar.dot(this.direction),l=-ar.dot(Ra),c=ar.lengthSq(),u=Math.abs(1-o*o);let h,d,f,m;if(u>0)if(h=o*l-a,d=o*a-l,m=s*u,h>=0)if(d>=-m)if(d<=m){const v=1/u;h*=v,d*=v,f=h*(h+o*d+2*a)+d*(o*h+d+2*l)+c}else d=s,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d=-s,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d<=-m?(h=Math.max(0,-(-o*s+a)),d=h>0?-s:Math.min(Math.max(-s,-l),s),f=-h*h+d*(d+2*l)+c):d<=m?(h=0,d=Math.min(Math.max(-s,-l),s),f=d*(d+2*l)+c):(h=Math.max(0,-(o*s+a)),d=h>0?s:Math.min(Math.max(-s,-l),s),f=-h*h+d*(d+2*l)+c);else d=o>0?-s:s,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),r&&r.copy(Cc).addScaledVector(Ra,d),f}intersectSphere(e,t){Bi.subVectors(e.center,this.origin);const n=Bi.dot(this.direction),r=Bi.dot(Bi)-n*n,s=e.radius*e.radius;if(r>s)return null;const o=Math.sqrt(s-r),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,s,o,a,l;const c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),u>=0?(s=(e.min.y-d.y)*u,o=(e.max.y-d.y)*u):(s=(e.max.y-d.y)*u,o=(e.min.y-d.y)*u),n>o||s>r||((s>n||isNaN(n))&&(n=s),(o<r||isNaN(r))&&(r=o),h>=0?(a=(e.min.z-d.z)*h,l=(e.max.z-d.z)*h):(a=(e.max.z-d.z)*h,l=(e.min.z-d.z)*h),n>l||a>r)||((a>n||n!==n)&&(n=a),(l<r||r!==r)&&(r=l),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Bi)!==null}intersectTriangle(e,t,n,r,s){Pc.subVectors(t,e),Ca.subVectors(n,e),Ic.crossVectors(Pc,Ca);let o=this.direction.dot(Ic),a;if(o>0){if(r)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ar.subVectors(this.origin,e);const l=a*this.direction.dot(Ca.crossVectors(ar,Ca));if(l<0)return null;const c=a*this.direction.dot(Pc.cross(ar));if(c<0||l+c>o)return null;const u=-a*ar.dot(Ic);return u<0?null:this.at(u/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ye{constructor(e,t,n,r,s,o,a,l,c,u,h,d,f,m,v,g){Ye.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,o,a,l,c,u,h,d,f,m,v,g)}set(e,t,n,r,s,o,a,l,c,u,h,d,f,m,v,g){const p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=r,p[1]=s,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=u,p[10]=h,p[14]=d,p[3]=f,p[7]=m,p[11]=v,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ye().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,r=1/ls.setFromMatrixColumn(e,0).length(),s=1/ls.setFromMatrixColumn(e,1).length(),o=1/ls.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,r=e.y,s=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(r),c=Math.sin(r),u=Math.cos(s),h=Math.sin(s);if(e.order==="XYZ"){const d=o*u,f=o*h,m=a*u,v=a*h;t[0]=l*u,t[4]=-l*h,t[8]=c,t[1]=f+m*c,t[5]=d-v*c,t[9]=-a*l,t[2]=v-d*c,t[6]=m+f*c,t[10]=o*l}else if(e.order==="YXZ"){const d=l*u,f=l*h,m=c*u,v=c*h;t[0]=d+v*a,t[4]=m*a-f,t[8]=o*c,t[1]=o*h,t[5]=o*u,t[9]=-a,t[2]=f*a-m,t[6]=v+d*a,t[10]=o*l}else if(e.order==="ZXY"){const d=l*u,f=l*h,m=c*u,v=c*h;t[0]=d-v*a,t[4]=-o*h,t[8]=m+f*a,t[1]=f+m*a,t[5]=o*u,t[9]=v-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){const d=o*u,f=o*h,m=a*u,v=a*h;t[0]=l*u,t[4]=m*c-f,t[8]=d*c+v,t[1]=l*h,t[5]=v*c+d,t[9]=f*c-m,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){const d=o*l,f=o*c,m=a*l,v=a*c;t[0]=l*u,t[4]=v-d*h,t[8]=m*h+f,t[1]=h,t[5]=o*u,t[9]=-a*u,t[2]=-c*u,t[6]=f*h+m,t[10]=d-v*h}else if(e.order==="XZY"){const d=o*l,f=o*c,m=a*l,v=a*c;t[0]=l*u,t[4]=-h,t[8]=c*u,t[1]=d*h+v,t[5]=o*u,t[9]=f*h-m,t[2]=m*h-f,t[6]=a*u,t[10]=v*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(p_,e,m_)}lookAt(e,t,n){const r=this.elements;return kn.subVectors(e,t),kn.lengthSq()===0&&(kn.z=1),kn.normalize(),lr.crossVectors(n,kn),lr.lengthSq()===0&&(Math.abs(n.z)===1?kn.x+=1e-4:kn.z+=1e-4,kn.normalize(),lr.crossVectors(n,kn)),lr.normalize(),Pa.crossVectors(kn,lr),r[0]=lr.x,r[4]=Pa.x,r[8]=kn.x,r[1]=lr.y,r[5]=Pa.y,r[9]=kn.y,r[2]=lr.z,r[6]=Pa.z,r[10]=kn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,r=t.elements,s=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],u=n[1],h=n[5],d=n[9],f=n[13],m=n[2],v=n[6],g=n[10],p=n[14],M=n[3],y=n[7],_=n[11],A=n[15],E=r[0],w=r[4],P=r[8],x=r[12],S=r[1],R=r[5],N=r[9],F=r[13],V=r[2],H=r[6],L=r[10],k=r[14],D=r[3],G=r[7],q=r[11],ne=r[15];return s[0]=o*E+a*S+l*V+c*D,s[4]=o*w+a*R+l*H+c*G,s[8]=o*P+a*N+l*L+c*q,s[12]=o*x+a*F+l*k+c*ne,s[1]=u*E+h*S+d*V+f*D,s[5]=u*w+h*R+d*H+f*G,s[9]=u*P+h*N+d*L+f*q,s[13]=u*x+h*F+d*k+f*ne,s[2]=m*E+v*S+g*V+p*D,s[6]=m*w+v*R+g*H+p*G,s[10]=m*P+v*N+g*L+p*q,s[14]=m*x+v*F+g*k+p*ne,s[3]=M*E+y*S+_*V+A*D,s[7]=M*w+y*R+_*H+A*G,s[11]=M*P+y*N+_*L+A*q,s[15]=M*x+y*F+_*k+A*ne,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],r=e[8],s=e[12],o=e[1],a=e[5],l=e[9],c=e[13],u=e[2],h=e[6],d=e[10],f=e[14],m=e[3],v=e[7],g=e[11],p=e[15];return m*(+s*l*h-r*c*h-s*a*d+n*c*d+r*a*f-n*l*f)+v*(+t*l*f-t*c*d+s*o*d-r*o*f+r*c*u-s*l*u)+g*(+t*c*h-t*a*f-s*o*h+n*o*f+s*a*u-n*c*u)+p*(-r*a*u-t*l*h+t*a*d+r*o*h-n*o*d+n*l*u)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],h=e[9],d=e[10],f=e[11],m=e[12],v=e[13],g=e[14],p=e[15],M=h*g*c-v*d*c+v*l*f-a*g*f-h*l*p+a*d*p,y=m*d*c-u*g*c-m*l*f+o*g*f+u*l*p-o*d*p,_=u*v*c-m*h*c+m*a*f-o*v*f-u*a*p+o*h*p,A=m*h*l-u*v*l-m*a*d+o*v*d+u*a*g-o*h*g,E=t*M+n*y+r*_+s*A;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const w=1/E;return e[0]=M*w,e[1]=(v*d*s-h*g*s-v*r*f+n*g*f+h*r*p-n*d*p)*w,e[2]=(a*g*s-v*l*s+v*r*c-n*g*c-a*r*p+n*l*p)*w,e[3]=(h*l*s-a*d*s-h*r*c+n*d*c+a*r*f-n*l*f)*w,e[4]=y*w,e[5]=(u*g*s-m*d*s+m*r*f-t*g*f-u*r*p+t*d*p)*w,e[6]=(m*l*s-o*g*s-m*r*c+t*g*c+o*r*p-t*l*p)*w,e[7]=(o*d*s-u*l*s+u*r*c-t*d*c-o*r*f+t*l*f)*w,e[8]=_*w,e[9]=(m*h*s-u*v*s-m*n*f+t*v*f+u*n*p-t*h*p)*w,e[10]=(o*v*s-m*a*s+m*n*c-t*v*c-o*n*p+t*a*p)*w,e[11]=(u*a*s-o*h*s-u*n*c+t*h*c+o*n*f-t*a*f)*w,e[12]=A*w,e[13]=(u*v*r-m*h*r+m*n*d-t*v*d-u*n*g+t*h*g)*w,e[14]=(m*a*r-o*v*r-m*n*l+t*v*l+o*n*g-t*a*g)*w,e[15]=(o*h*r-u*a*r+u*n*l-t*h*l-o*n*d+t*a*d)*w,this}scale(e){const t=this.elements,n=e.x,r=e.y,s=e.z;return t[0]*=n,t[4]*=r,t[8]*=s,t[1]*=n,t[5]*=r,t[9]*=s,t[2]*=n,t[6]*=r,t[10]*=s,t[3]*=n,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),r=Math.sin(t),s=1-n,o=e.x,a=e.y,l=e.z,c=s*o,u=s*a;return this.set(c*o+n,c*a-r*l,c*l+r*a,0,c*a+r*l,u*a+n,u*l-r*o,0,c*l-r*a,u*l+r*o,s*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,s,o){return this.set(1,n,s,0,e,1,o,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){const r=this.elements,s=t._x,o=t._y,a=t._z,l=t._w,c=s+s,u=o+o,h=a+a,d=s*c,f=s*u,m=s*h,v=o*u,g=o*h,p=a*h,M=l*c,y=l*u,_=l*h,A=n.x,E=n.y,w=n.z;return r[0]=(1-(v+p))*A,r[1]=(f+_)*A,r[2]=(m-y)*A,r[3]=0,r[4]=(f-_)*E,r[5]=(1-(d+p))*E,r[6]=(g+M)*E,r[7]=0,r[8]=(m+y)*w,r[9]=(g-M)*w,r[10]=(1-(d+v))*w,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){const r=this.elements;let s=ls.set(r[0],r[1],r[2]).length();const o=ls.set(r[4],r[5],r[6]).length(),a=ls.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),e.x=r[12],e.y=r[13],e.z=r[14],ci.copy(this);const c=1/s,u=1/o,h=1/a;return ci.elements[0]*=c,ci.elements[1]*=c,ci.elements[2]*=c,ci.elements[4]*=u,ci.elements[5]*=u,ci.elements[6]*=u,ci.elements[8]*=h,ci.elements[9]*=h,ci.elements[10]*=h,t.setFromRotationMatrix(ci),n.x=s,n.y=o,n.z=a,this}makePerspective(e,t,n,r,s,o,a=Ei,l=!1){const c=this.elements,u=2*s/(t-e),h=2*s/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r);let m,v;if(l)m=s/(o-s),v=o*s/(o-s);else if(a===Ei)m=-(o+s)/(o-s),v=-2*o*s/(o-s);else if(a===Fl)m=-o/(o-s),v=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,s,o,a=Ei,l=!1){const c=this.elements,u=2/(t-e),h=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r);let m,v;if(l)m=1/(o-s),v=o/(o-s);else if(a===Ei)m=-2/(o-s),v=-(o+s)/(o-s);else if(a===Fl)m=-1/(o-s),v=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=h,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let r=0;r<16;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const ls=new C,ci=new Ye,p_=new C(0,0,0),m_=new C(1,1,1),lr=new C,Pa=new C,kn=new C,af=new Ye,lf=new Je;class vn{constructor(e=0,t=0,n=0,r=vn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const r=e.elements,s=r[0],o=r[4],a=r[8],l=r[1],c=r[5],u=r[9],h=r[2],d=r[6],f=r[10];switch(t){case"XYZ":this._y=Math.asin(mt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-mt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(mt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-mt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(mt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-mt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-u,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return af.makeRotationFromQuaternion(e),this.setFromRotationMatrix(af,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return lf.setFromEuler(this),this.setFromQuaternion(lf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}vn.DEFAULT_ORDER="XYZ";class pd{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let g_=0;const cf=new C,cs=new Je,ki=new Ye,Ia=new C,wo=new C,v_=new C,__=new Je,uf=new C(1,0,0),hf=new C(0,1,0),df=new C(0,0,1),ff={type:"added"},x_={type:"removed"},us={type:"childadded",child:null},Lc={type:"childremoved",child:null};class Rt extends es{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:g_++}),this.uuid=ii(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Rt.DEFAULT_UP.clone();const e=new C,t=new vn,n=new Je,r=new C(1,1,1);function s(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new Ye},normalMatrix:{value:new st}}),this.matrix=new Ye,this.matrixWorld=new Ye,this.matrixAutoUpdate=Rt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Rt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new pd,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return cs.setFromAxisAngle(e,t),this.quaternion.multiply(cs),this}rotateOnWorldAxis(e,t){return cs.setFromAxisAngle(e,t),this.quaternion.premultiply(cs),this}rotateX(e){return this.rotateOnAxis(uf,e)}rotateY(e){return this.rotateOnAxis(hf,e)}rotateZ(e){return this.rotateOnAxis(df,e)}translateOnAxis(e,t){return cf.copy(e).applyQuaternion(this.quaternion),this.position.add(cf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(uf,e)}translateY(e){return this.translateOnAxis(hf,e)}translateZ(e){return this.translateOnAxis(df,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ki.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ia.copy(e):Ia.set(e,t,n);const r=this.parent;this.updateWorldMatrix(!0,!1),wo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ki.lookAt(wo,Ia,this.up):ki.lookAt(Ia,wo,this.up),this.quaternion.setFromRotationMatrix(ki),r&&(ki.extractRotation(r.matrixWorld),cs.setFromRotationMatrix(ki),this.quaternion.premultiply(cs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ff),us.child=e,this.dispatchEvent(us),us.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(x_),Lc.child=e,this.dispatchEvent(Lc),Lc.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ki.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ki.multiply(e.parent.matrixWorld)),e.applyMatrix4(ki),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ff),us.child=e,this.dispatchEvent(us),us.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){const o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wo,e,v_),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wo,__,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(a=>({...a})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const h=l[c];s(e.shapes,h)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(e.materials,this.material[l]));r.material=a}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];r.animations.push(s(e.animations,l))}}if(t){const a=o(e.geometries),l=o(e.materials),c=o(e.textures),u=o(e.images),h=o(e.shapes),d=o(e.skeletons),f=o(e.animations),m=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=r,n;function o(a){const l=[];for(const c in a){const u=a[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const r=e.children[n];this.add(r.clone())}return this}}Rt.DEFAULT_UP=new C(0,1,0);Rt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Rt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const ui=new C,zi=new C,Dc=new C,Vi=new C,hs=new C,ds=new C,pf=new C,Nc=new C,Uc=new C,Oc=new C,Fc=new Nt,Bc=new Nt,kc=new Nt;class ti{constructor(e=new C,t=new C,n=new C){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),ui.subVectors(e,t),r.cross(ui);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,n,r,s){ui.subVectors(r,t),zi.subVectors(n,t),Dc.subVectors(e,t);const o=ui.dot(ui),a=ui.dot(zi),l=ui.dot(Dc),c=zi.dot(zi),u=zi.dot(Dc),h=o*c-a*a;if(h===0)return s.set(0,0,0),null;const d=1/h,f=(c*l-a*u)*d,m=(o*u-a*l)*d;return s.set(1-f-m,m,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Vi)===null?!1:Vi.x>=0&&Vi.y>=0&&Vi.x+Vi.y<=1}static getInterpolation(e,t,n,r,s,o,a,l){return this.getBarycoord(e,t,n,r,Vi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Vi.x),l.addScaledVector(o,Vi.y),l.addScaledVector(a,Vi.z),l)}static getInterpolatedAttribute(e,t,n,r,s,o){return Fc.setScalar(0),Bc.setScalar(0),kc.setScalar(0),Fc.fromBufferAttribute(e,t),Bc.fromBufferAttribute(e,n),kc.fromBufferAttribute(e,r),o.setScalar(0),o.addScaledVector(Fc,s.x),o.addScaledVector(Bc,s.y),o.addScaledVector(kc,s.z),o}static isFrontFacing(e,t,n,r){return ui.subVectors(n,t),zi.subVectors(e,t),ui.cross(zi).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ui.subVectors(this.c,this.b),zi.subVectors(this.a,this.b),ui.cross(zi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return ti.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return ti.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,r,s){return ti.getInterpolation(e,this.a,this.b,this.c,t,n,r,s)}containsPoint(e){return ti.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return ti.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,r=this.b,s=this.c;let o,a;hs.subVectors(r,n),ds.subVectors(s,n),Nc.subVectors(e,n);const l=hs.dot(Nc),c=ds.dot(Nc);if(l<=0&&c<=0)return t.copy(n);Uc.subVectors(e,r);const u=hs.dot(Uc),h=ds.dot(Uc);if(u>=0&&h<=u)return t.copy(r);const d=l*h-u*c;if(d<=0&&l>=0&&u<=0)return o=l/(l-u),t.copy(n).addScaledVector(hs,o);Oc.subVectors(e,s);const f=hs.dot(Oc),m=ds.dot(Oc);if(m>=0&&f<=m)return t.copy(s);const v=f*c-l*m;if(v<=0&&c>=0&&m<=0)return a=c/(c-m),t.copy(n).addScaledVector(ds,a);const g=u*m-f*h;if(g<=0&&h-u>=0&&f-m>=0)return pf.subVectors(s,r),a=(h-u)/(h-u+(f-m)),t.copy(r).addScaledVector(pf,a);const p=1/(g+v+d);return o=v*p,a=d*p,t.copy(n).addScaledVector(hs,o).addScaledVector(ds,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const ng={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},cr={h:0,s:0,l:0},La={h:0,s:0,l:0};function zc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Oe{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=en){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,wt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=wt.workingColorSpace){return this.r=e,this.g=t,this.b=n,wt.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=wt.workingColorSpace){if(e=dd(e,1),t=mt(t,0,1),n=mt(n,0,1),t===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+t):n+t-n*t,o=2*n-s;this.r=zc(o,s,e+1/3),this.g=zc(o,s,e),this.b=zc(o,s,e-1/3)}return wt.colorSpaceToWorking(this,r),this}setStyle(e,t=en){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=en){const n=ng[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ji(e.r),this.g=Ji(e.g),this.b=Ji(e.b),this}copyLinearToSRGB(e){return this.r=Bs(e.r),this.g=Bs(e.g),this.b=Bs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=en){return wt.workingToColorSpace(Sn.copy(this),e),Math.round(mt(Sn.r*255,0,255))*65536+Math.round(mt(Sn.g*255,0,255))*256+Math.round(mt(Sn.b*255,0,255))}getHexString(e=en){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=wt.workingColorSpace){wt.workingToColorSpace(Sn.copy(this),t);const n=Sn.r,r=Sn.g,s=Sn.b,o=Math.max(n,r,s),a=Math.min(n,r,s);let l,c;const u=(a+o)/2;if(a===o)l=0,c=0;else{const h=o-a;switch(c=u<=.5?h/(o+a):h/(2-o-a),o){case n:l=(r-s)/h+(r<s?6:0);break;case r:l=(s-n)/h+2;break;case s:l=(n-r)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=wt.workingColorSpace){return wt.workingToColorSpace(Sn.copy(this),t),e.r=Sn.r,e.g=Sn.g,e.b=Sn.b,e}getStyle(e=en){wt.workingToColorSpace(Sn.copy(this),e);const t=Sn.r,n=Sn.g,r=Sn.b;return e!==en?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(e,t,n){return this.getHSL(cr),this.setHSL(cr.h+e,cr.s+t,cr.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(cr),e.getHSL(La);const n=jo(cr.h,La.h,t),r=jo(cr.s,La.s,t),s=jo(cr.l,La.l,t);return this.setHSL(n,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*r,this.g=s[1]*t+s[4]*n+s[7]*r,this.b=s[2]*t+s[5]*n+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Sn=new Oe;Oe.NAMES=ng;let y_=0;class Gn extends es{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:y_++}),this.uuid=ii(),this.name="",this.type="Material",this.blending=Fs,this.side=pi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Hu,this.blendDst=Gu,this.blendEquation=Xr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Oe(0,0,0),this.blendAlpha=0,this.depthFunc=Gs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Qd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=is,this.stencilZFail=is,this.stencilZPass=is,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const r=this[t];if(r===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Fs&&(n.blending=this.blending),this.side!==pi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Hu&&(n.blendSrc=this.blendSrc),this.blendDst!==Gu&&(n.blendDst=this.blendDst),this.blendEquation!==Xr&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Gs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Qd&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==is&&(n.stencilFail=this.stencilFail),this.stencilZFail!==is&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==is&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){const o=[];for(const a in s){const l=s[a];delete l.metadata,o.push(l)}return o}if(t){const s=r(e.textures),o=r(e.images);s.length>0&&(n.textures=s),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const r=t.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class Wt extends Gn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Oe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vn,this.combine=Vm,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const on=new C,Da=new me;let M_=0;class Ct{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:M_++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Rh,this.updateRanges=[],this.gpuType=fi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Da.fromBufferAttribute(this,t),Da.applyMatrix3(e),this.setXY(t,Da.x,Da.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyMatrix3(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyMatrix4(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyNormalMatrix(e),this.setXYZ(t,on.x,on.y,on.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.transformDirection(e),this.setXYZ(t,on.x,on.y,on.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=di(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Bt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=di(t,this.array)),t}setX(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=di(t,this.array)),t}setY(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=di(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=di(t,this.array)),t}setW(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array),r=Bt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array),r=Bt(r,this.array),s=Bt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Rh&&(e.usage=this.usage),e}}class ig extends Ct{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class rg extends Ct{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class ut extends Ct{constructor(e,t,n){super(new Float32Array(e),t,n)}}let S_=0;const Zn=new Ye,Vc=new Rt,fs=new C,zn=new Ii,bo=new Ii,mn=new C;class gt extends es{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:S_++}),this.uuid=ii(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(eg(e)?rg:ig)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new st().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Zn.makeRotationFromQuaternion(e),this.applyMatrix4(Zn),this}rotateX(e){return Zn.makeRotationX(e),this.applyMatrix4(Zn),this}rotateY(e){return Zn.makeRotationY(e),this.applyMatrix4(Zn),this}rotateZ(e){return Zn.makeRotationZ(e),this.applyMatrix4(Zn),this}translate(e,t,n){return Zn.makeTranslation(e,t,n),this.applyMatrix4(Zn),this}scale(e,t,n){return Zn.makeScale(e,t,n),this.applyMatrix4(Zn),this}lookAt(e){return Vc.lookAt(e),Vc.updateMatrix(),this.applyMatrix4(Vc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(fs).negate(),this.translate(fs.x,fs.y,fs.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let r=0,s=e.length;r<s;r++){const o=e[r];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ut(n,3))}else{const n=Math.min(e.length,t.count);for(let r=0;r<n;r++){const s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ii);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,r=t.length;n<r;n++){const s=t[n];zn.setFromBufferAttribute(s),this.morphTargetsRelative?(mn.addVectors(this.boundingBox.min,zn.min),this.boundingBox.expandByPoint(mn),mn.addVectors(this.boundingBox.max,zn.max),this.boundingBox.expandByPoint(mn)):(this.boundingBox.expandByPoint(zn.min),this.boundingBox.expandByPoint(zn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Li);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(e){const n=this.boundingSphere.center;if(zn.setFromBufferAttribute(e),t)for(let s=0,o=t.length;s<o;s++){const a=t[s];bo.setFromBufferAttribute(a),this.morphTargetsRelative?(mn.addVectors(zn.min,bo.min),zn.expandByPoint(mn),mn.addVectors(zn.max,bo.max),zn.expandByPoint(mn)):(zn.expandByPoint(bo.min),zn.expandByPoint(bo.max))}zn.getCenter(n);let r=0;for(let s=0,o=e.count;s<o;s++)mn.fromBufferAttribute(e,s),r=Math.max(r,n.distanceToSquared(mn));if(t)for(let s=0,o=t.length;s<o;s++){const a=t[s],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)mn.fromBufferAttribute(a,c),l&&(fs.fromBufferAttribute(e,c),mn.add(fs)),r=Math.max(r,n.distanceToSquared(mn))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,r=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ct(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],l=[];for(let P=0;P<n.count;P++)a[P]=new C,l[P]=new C;const c=new C,u=new C,h=new C,d=new me,f=new me,m=new me,v=new C,g=new C;function p(P,x,S){c.fromBufferAttribute(n,P),u.fromBufferAttribute(n,x),h.fromBufferAttribute(n,S),d.fromBufferAttribute(s,P),f.fromBufferAttribute(s,x),m.fromBufferAttribute(s,S),u.sub(c),h.sub(c),f.sub(d),m.sub(d);const R=1/(f.x*m.y-m.x*f.y);isFinite(R)&&(v.copy(u).multiplyScalar(m.y).addScaledVector(h,-f.y).multiplyScalar(R),g.copy(h).multiplyScalar(f.x).addScaledVector(u,-m.x).multiplyScalar(R),a[P].add(v),a[x].add(v),a[S].add(v),l[P].add(g),l[x].add(g),l[S].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let P=0,x=M.length;P<x;++P){const S=M[P],R=S.start,N=S.count;for(let F=R,V=R+N;F<V;F+=3)p(e.getX(F+0),e.getX(F+1),e.getX(F+2))}const y=new C,_=new C,A=new C,E=new C;function w(P){A.fromBufferAttribute(r,P),E.copy(A);const x=a[P];y.copy(x),y.sub(A.multiplyScalar(A.dot(x))).normalize(),_.crossVectors(E,x);const R=_.dot(l[P])<0?-1:1;o.setXYZW(P,y.x,y.y,y.z,R)}for(let P=0,x=M.length;P<x;++P){const S=M[P],R=S.start,N=S.count;for(let F=R,V=R+N;F<V;F+=3)w(e.getX(F+0)),w(e.getX(F+1)),w(e.getX(F+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ct(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const r=new C,s=new C,o=new C,a=new C,l=new C,c=new C,u=new C,h=new C;if(e)for(let d=0,f=e.count;d<f;d+=3){const m=e.getX(d+0),v=e.getX(d+1),g=e.getX(d+2);r.fromBufferAttribute(t,m),s.fromBufferAttribute(t,v),o.fromBufferAttribute(t,g),u.subVectors(o,s),h.subVectors(r,s),u.cross(h),a.fromBufferAttribute(n,m),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,g),a.add(u),l.add(u),c.add(u),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)r.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),u.subVectors(o,s),h.subVectors(r,s),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)mn.fromBufferAttribute(e,t),mn.normalize(),e.setXYZ(t,mn.x,mn.y,mn.z)}toNonIndexed(){function e(a,l){const c=a.array,u=a.itemSize,h=a.normalized,d=new c.constructor(l.length*u);let f=0,m=0;for(let v=0,g=l.length;v<g;v++){a.isInterleavedBufferAttribute?f=l[v]*a.data.stride+a.offset:f=l[v]*u;for(let p=0;p<u;p++)d[m++]=c[f++]}return new Ct(d,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new gt,n=this.index.array,r=this.attributes;for(const a in r){const l=r[a],c=e(l,n);t.setAttribute(a,c)}const s=this.morphAttributes;for(const a in s){const l=[],c=s[a];for(let u=0,h=c.length;u<h;u++){const d=c[u],f=e(d,n);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const r={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){const f=c[h];u.push(f.toJSON(e.data))}u.length>0&&(r[l]=u,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const r=e.attributes;for(const c in r){const u=r[c];this.setAttribute(c,u.clone(t))}const s=e.morphAttributes;for(const c in s){const u=[],h=s[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let c=0,u=o.length;c<u;c++){const h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}const a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const mf=new Ye,Nr=new va,Na=new Li,gf=new C,Ua=new C,Oa=new C,Fa=new C,Hc=new C,Ba=new C,vf=new C,ka=new C;class De extends Rt{constructor(e=new gt,t=new Wt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){const a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){const n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(r,e);const a=this.morphTargetInfluences;if(s&&a){Ba.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const u=a[l],h=s[l];u!==0&&(Hc.fromBufferAttribute(h,e),o?Ba.addScaledVector(Hc,u):Ba.addScaledVector(Hc.sub(t),u))}t.add(Ba)}return t}raycast(e,t){const n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Na.copy(n.boundingSphere),Na.applyMatrix4(s),Nr.copy(e.ray).recast(e.near),!(Na.containsPoint(Nr.origin)===!1&&(Nr.intersectSphere(Na,gf)===null||Nr.origin.distanceToSquared(gf)>(e.far-e.near)**2))&&(mf.copy(s).invert(),Nr.copy(e.ray).applyMatrix4(mf),!(n.boundingBox!==null&&Nr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Nr)))}_computeIntersections(e,t,n){let r;const s=this.geometry,o=this.material,a=s.index,l=s.attributes.position,c=s.attributes.uv,u=s.attributes.uv1,h=s.attributes.normal,d=s.groups,f=s.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,v=d.length;m<v;m++){const g=d[m],p=o[g.materialIndex],M=Math.max(g.start,f.start),y=Math.min(a.count,Math.min(g.start+g.count,f.start+f.count));for(let _=M,A=y;_<A;_+=3){const E=a.getX(_),w=a.getX(_+1),P=a.getX(_+2);r=za(this,p,e,n,c,u,h,E,w,P),r&&(r.faceIndex=Math.floor(_/3),r.face.materialIndex=g.materialIndex,t.push(r))}}else{const m=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let g=m,p=v;g<p;g+=3){const M=a.getX(g),y=a.getX(g+1),_=a.getX(g+2);r=za(this,o,e,n,c,u,h,M,y,_),r&&(r.faceIndex=Math.floor(g/3),t.push(r))}}else if(l!==void 0)if(Array.isArray(o))for(let m=0,v=d.length;m<v;m++){const g=d[m],p=o[g.materialIndex],M=Math.max(g.start,f.start),y=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let _=M,A=y;_<A;_+=3){const E=_,w=_+1,P=_+2;r=za(this,p,e,n,c,u,h,E,w,P),r&&(r.faceIndex=Math.floor(_/3),r.face.materialIndex=g.materialIndex,t.push(r))}}else{const m=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let g=m,p=v;g<p;g+=3){const M=g,y=g+1,_=g+2;r=za(this,o,e,n,c,u,h,M,y,_),r&&(r.faceIndex=Math.floor(g/3),t.push(r))}}}}function w_(i,e,t,n,r,s,o,a){let l;if(e.side===yn?l=n.intersectTriangle(o,s,r,!0,a):l=n.intersectTriangle(r,s,o,e.side===pi,a),l===null)return null;ka.copy(a),ka.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(ka);return c<t.near||c>t.far?null:{distance:c,point:ka.clone(),object:i}}function za(i,e,t,n,r,s,o,a,l,c){i.getVertexPosition(a,Ua),i.getVertexPosition(l,Oa),i.getVertexPosition(c,Fa);const u=w_(i,e,t,n,Ua,Oa,Fa,vf);if(u){const h=new C;ti.getBarycoord(vf,Ua,Oa,Fa,h),r&&(u.uv=ti.getInterpolatedAttribute(r,a,l,c,h,new me)),s&&(u.uv1=ti.getInterpolatedAttribute(s,a,l,c,h,new me)),o&&(u.normal=ti.getInterpolatedAttribute(o,a,l,c,h,new C),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const d={a,b:l,c,normal:new C,materialIndex:0};ti.getNormal(Ua,Oa,Fa,d.normal),u.face=d,u.barycoord=h}return u}class ri extends gt{constructor(e=1,t=1,n=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:s,depthSegments:o};const a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);const l=[],c=[],u=[],h=[];let d=0,f=0;m("z","y","x",-1,-1,n,t,e,o,s,0),m("z","y","x",1,-1,n,t,-e,o,s,1),m("x","z","y",1,1,e,n,t,r,o,2),m("x","z","y",1,-1,e,n,-t,r,o,3),m("x","y","z",1,-1,e,t,n,r,s,4),m("x","y","z",-1,-1,e,t,-n,r,s,5),this.setIndex(l),this.setAttribute("position",new ut(c,3)),this.setAttribute("normal",new ut(u,3)),this.setAttribute("uv",new ut(h,2));function m(v,g,p,M,y,_,A,E,w,P,x){const S=_/w,R=A/P,N=_/2,F=A/2,V=E/2,H=w+1,L=P+1;let k=0,D=0;const G=new C;for(let q=0;q<L;q++){const ne=q*R-F;for(let ce=0;ce<H;ce++){const Me=ce*S-N;G[v]=Me*M,G[g]=ne*y,G[p]=V,c.push(G.x,G.y,G.z),G[v]=0,G[g]=0,G[p]=E>0?1:-1,u.push(G.x,G.y,G.z),h.push(ce/w),h.push(1-q/P),k+=1}}for(let q=0;q<P;q++)for(let ne=0;ne<w;ne++){const ce=d+ne+H*q,Me=d+ne+H*(q+1),le=d+(ne+1)+H*(q+1),ue=d+(ne+1)+H*q;l.push(ce,Me,ue),l.push(Me,le,ue),D+=6}a.addGroup(f,D,x),f+=D,d+=k}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ri(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Ys(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const r=i[t][n];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=r.clone():Array.isArray(r)?e[t][n]=r.slice():e[t][n]=r}}return e}function An(i){const e={};for(let t=0;t<i.length;t++){const n=Ys(i[t]);for(const r in n)e[r]=n[r]}return e}function b_(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function sg(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:wt.workingColorSpace}const md={clone:Ys,merge:An};var T_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,E_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class si extends Gn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=T_,this.fragmentShader=E_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ys(e.uniforms),this.uniformsGroups=b_(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const r in this.uniforms){const o=this.uniforms[r].value;o&&o.isTexture?t.uniforms[r]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[r]={type:"m4",value:o.toArray()}:t.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class og extends Rt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ye,this.projectionMatrix=new Ye,this.projectionMatrixInverse=new Ye,this.coordinateSystem=Ei,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ur=new C,_f=new me,xf=new me;class Cn extends og{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=js*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan($o*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return js*2*Math.atan(Math.tan($o*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ur.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ur.x,ur.y).multiplyScalar(-e/ur.z),ur.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ur.x,ur.y).multiplyScalar(-e/ur.z)}getViewSize(e,t){return this.getViewBounds(e,_f,xf),t.subVectors(xf,_f)}setViewOffset(e,t,n,r,s,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan($o*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,s=-.5*r;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;s+=o.offsetX*r/l,t-=o.offsetY*n/c,r*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(s+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const ps=-90,ms=1;class A_ extends Rt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new Cn(ps,ms,e,t);r.layers=this.layers,this.add(r);const s=new Cn(ps,ms,e,t);s.layers=this.layers,this.add(s);const o=new Cn(ps,ms,e,t);o.layers=this.layers,this.add(o);const a=new Cn(ps,ms,e,t);a.layers=this.layers,this.add(a);const l=new Cn(ps,ms,e,t);l.layers=this.layers,this.add(l);const c=new Cn(ps,ms,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,r,s,o,a,l]=t;for(const c of t)this.remove(c);if(e===Ei)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Fl)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,o,a,l,c,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,s),e.setRenderTarget(n,1,r),e.render(t,o),e.setRenderTarget(n,2,r),e.render(t,a),e.setRenderTarget(n,3,r),e.render(t,l),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,r),e.render(t,u),e.setRenderTarget(h,d,f),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class ag extends dn{constructor(e=[],t=Ws,n,r,s,o,a,l,c,u){super(e,t,n,r,s,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class R_ extends Ri{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ag(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new ri(5,5,5),s=new si({name:"CubemapFromEquirect",uniforms:Ys(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:yn,blending:br});s.uniforms.tEquirect.value=t;const o=new De(r,s),a=t.minFilter;return t.minFilter===Ti&&(t.minFilter=Pn),new A_(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){const s=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,r);e.setRenderTarget(s)}}class Fe extends Rt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const C_={type:"move"};class Gc{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Fe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Fe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Fe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,s=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(const v of e.hand.values()){const g=t.getJointPose(v,n),p=this._getHandJoint(c,v);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}const u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(C_)))}return a!==null&&(a.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Fe;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class gd{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Oe(e),this.near=t,this.far=n}clone(){return new gd(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class P_ extends Rt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new vn,this.environmentIntensity=1,this.environmentRotation=new vn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class lg{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Rh,this.updateRanges=[],this.version=0,this.uuid=ii()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,s=this.stride;r<s;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ii()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ii()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Tn=new C;class la{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Tn.fromBufferAttribute(this,t),Tn.applyMatrix4(e),this.setXYZ(t,Tn.x,Tn.y,Tn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Tn.fromBufferAttribute(this,t),Tn.applyNormalMatrix(e),this.setXYZ(t,Tn.x,Tn.y,Tn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Tn.fromBufferAttribute(this,t),Tn.transformDirection(e),this.setXYZ(t,Tn.x,Tn.y,Tn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=di(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Bt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Bt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=di(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=di(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=di(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=di(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array),r=Bt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Bt(t,this.array),n=Bt(n,this.array),r=Bt(r,this.array),s=Bt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=s,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return new Ct(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new la(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class ca extends Gn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Oe(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let gs;const To=new C,vs=new C,_s=new C,xs=new me,Eo=new me,cg=new Ye,Va=new C,Ao=new C,Ha=new C,yf=new me,Wc=new me,Mf=new me;class Bl extends Rt{constructor(e=new ca){if(super(),this.isSprite=!0,this.type="Sprite",gs===void 0){gs=new gt;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new lg(t,5);gs.setIndex([0,1,2,0,2,3]),gs.setAttribute("position",new la(n,3,0,!1)),gs.setAttribute("uv",new la(n,2,3,!1))}this.geometry=gs,this.material=e,this.center=new me(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),vs.setFromMatrixScale(this.matrixWorld),cg.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),_s.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&vs.multiplyScalar(-_s.z);const n=this.material.rotation;let r,s;n!==0&&(s=Math.cos(n),r=Math.sin(n));const o=this.center;Ga(Va.set(-.5,-.5,0),_s,o,vs,r,s),Ga(Ao.set(.5,-.5,0),_s,o,vs,r,s),Ga(Ha.set(.5,.5,0),_s,o,vs,r,s),yf.set(0,0),Wc.set(1,0),Mf.set(1,1);let a=e.ray.intersectTriangle(Va,Ao,Ha,!1,To);if(a===null&&(Ga(Ao.set(-.5,.5,0),_s,o,vs,r,s),Wc.set(0,1),a=e.ray.intersectTriangle(Va,Ha,Ao,!1,To),a===null))return;const l=e.ray.origin.distanceTo(To);l<e.near||l>e.far||t.push({distance:l,point:To.clone(),uv:ti.getInterpolation(To,Va,Ao,Ha,yf,Wc,Mf,new me),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function Ga(i,e,t,n,r,s){xs.subVectors(i,t).addScalar(.5).multiply(n),r!==void 0?(Eo.x=s*xs.x-r*xs.y,Eo.y=r*xs.x+s*xs.y):Eo.copy(xs),i.copy(e),i.x+=Eo.x,i.y+=Eo.y,i.applyMatrix4(cg)}const Sf=new C,wf=new Nt,bf=new Nt,I_=new C,Tf=new Ye,Wa=new C,Xc=new Li,Ef=new Ye,qc=new va;class ug extends De{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Jd,this.bindMatrix=new Ye,this.bindMatrixInverse=new Ye,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Ii),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Wa),this.boundingBox.expandByPoint(Wa)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Li),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Wa),this.boundingSphere.expandByPoint(Wa)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){const n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Xc.copy(this.boundingSphere),Xc.applyMatrix4(r),e.ray.intersectsSphere(Xc)!==!1&&(Ef.copy(r).invert(),qc.copy(e.ray).applyMatrix4(Ef),!(this.boundingBox!==null&&qc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,qc)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new Nt,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);const s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Jd?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Rv?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,r=this.geometry;wf.fromBufferAttribute(r.attributes.skinIndex,e),bf.fromBufferAttribute(r.attributes.skinWeight,e),Sf.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let s=0;s<4;s++){const o=bf.getComponent(s);if(o!==0){const a=wf.getComponent(s);Tf.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(I_.copy(Sf).applyMatrix4(Tf),o)}}return t.applyMatrix4(this.bindMatrixInverse)}}class hg extends Rt{constructor(){super(),this.isBone=!0,this.type="Bone"}}class _a extends dn{constructor(e=null,t=1,n=1,r,s,o,a,l,c=cn,u=cn,h,d){super(null,o,a,l,c,u,r,s,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Af=new Ye,L_=new Ye;class co{constructor(e=[],t=[]){this.uuid=ii(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,r=this.bones.length;n<r;n++)this.boneInverses.push(new Ye)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new Ye;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let s=0,o=e.length;s<o;s++){const a=e[s]?e[s].matrixWorld:L_;Af.multiplyMatrices(a,t[s]),Af.toArray(n,s*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new co(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new _a(t,e,e,Hn,fi);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const r=this.bones[t];if(r.name===e)return r}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){const s=e.bones[n];let o=t[s];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),o=new hg),this.bones.push(o),this.boneInverses.push(new Ye().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let r=0,s=t.length;r<s;r++){const o=t[r];e.bones.push(o.uuid);const a=n[r];e.boneInverses.push(a.toArray())}return e}}class Ph extends Ct{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const ys=new Ye,Rf=new Ye,Xa=[],Cf=new Ii,D_=new Ye,Ro=new De,Co=new Li;class wn extends De{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ph(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<n;r++)this.setMatrixAt(r,D_)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ii),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ys),Cf.copy(e.boundingBox).applyMatrix4(ys),this.boundingBox.union(Cf)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Li),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ys),Co.copy(e.boundingSphere).applyMatrix4(ys),this.boundingSphere.union(Co)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,s=n.length+1,o=e*s+1;for(let a=0;a<n.length;a++)n[a]=r[o+a]}raycast(e,t){const n=this.matrixWorld,r=this.count;if(Ro.geometry=this.geometry,Ro.material=this.material,Ro.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Co.copy(this.boundingSphere),Co.applyMatrix4(n),e.ray.intersectsSphere(Co)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,ys),Rf.multiplyMatrices(n,ys),Ro.matrixWorld=Rf,Ro.raycast(e,Xa);for(let o=0,a=Xa.length;o<a;o++){const l=Xa[o];l.instanceId=s,l.object=this,t.push(l)}Xa.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ph(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new _a(new Float32Array(r*this.count),r,this.count,ad,fi));const s=this.morphTexture.source.data.data;let o=0;for(let c=0;c<n.length;c++)o+=n[c];const a=this.geometry.morphTargetsRelative?1:1-o,l=r*e;s[l]=a,s.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const $c=new C,N_=new C,U_=new st;class Hr{constructor(e=new C(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const r=$c.subVectors(n,t).cross(N_.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta($c),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||U_.getNormalMatrix(e),r=this.coplanarPoint($c).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Ur=new Li,O_=new me(.5,.5),qa=new C;class vd{constructor(e=new Hr,t=new Hr,n=new Hr,r=new Hr,s=new Hr,o=new Hr){this.planes=[e,t,n,r,s,o]}set(e,t,n,r,s,o){const a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Ei,n=!1){const r=this.planes,s=e.elements,o=s[0],a=s[1],l=s[2],c=s[3],u=s[4],h=s[5],d=s[6],f=s[7],m=s[8],v=s[9],g=s[10],p=s[11],M=s[12],y=s[13],_=s[14],A=s[15];if(r[0].setComponents(c-o,f-u,p-m,A-M).normalize(),r[1].setComponents(c+o,f+u,p+m,A+M).normalize(),r[2].setComponents(c+a,f+h,p+v,A+y).normalize(),r[3].setComponents(c-a,f-h,p-v,A-y).normalize(),n)r[4].setComponents(l,d,g,_).normalize(),r[5].setComponents(c-l,f-d,p-g,A-_).normalize();else if(r[4].setComponents(c-l,f-d,p-g,A-_).normalize(),t===Ei)r[5].setComponents(c+l,f+d,p+g,A+_).normalize();else if(t===Fl)r[5].setComponents(l,d,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ur.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ur.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ur)}intersectsSprite(e){Ur.center.set(0,0,0);const t=O_.distanceTo(e.center);return Ur.radius=.7071067811865476+t,Ur.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ur)}intersectsSphere(e){const t=this.planes,n=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const r=t[n];if(qa.x=r.normal.x>0?e.max.x:e.min.x,qa.y=r.normal.y>0?e.max.y:e.min.y,qa.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(qa)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Pr extends Gn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Oe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const kl=new C,zl=new C,Pf=new Ye,Po=new va,$a=new Li,jc=new C,If=new C;class xa extends Rt{constructor(e=new gt,t=new Pr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let r=1,s=t.count;r<s;r++)kl.fromBufferAttribute(t,r-1),zl.fromBufferAttribute(t,r),n[r]=n[r-1],n[r]+=kl.distanceTo(zl);e.setAttribute("lineDistance",new ut(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,r=this.matrixWorld,s=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),$a.copy(n.boundingSphere),$a.applyMatrix4(r),$a.radius+=s,e.ray.intersectsSphere($a)===!1)return;Pf.copy(r).invert(),Po.copy(e.ray).applyMatrix4(Pf);const a=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){const f=Math.max(0,o.start),m=Math.min(u.count,o.start+o.count);for(let v=f,g=m-1;v<g;v+=c){const p=u.getX(v),M=u.getX(v+1),y=ja(this,e,Po,l,p,M,v);y&&t.push(y)}if(this.isLineLoop){const v=u.getX(m-1),g=u.getX(f),p=ja(this,e,Po,l,v,g,m-1);p&&t.push(p)}}else{const f=Math.max(0,o.start),m=Math.min(d.count,o.start+o.count);for(let v=f,g=m-1;v<g;v+=c){const p=ja(this,e,Po,l,v,v+1,v);p&&t.push(p)}if(this.isLineLoop){const v=ja(this,e,Po,l,m-1,f,m-1);v&&t.push(v)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){const a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function ja(i,e,t,n,r,s,o){const a=i.geometry.attributes.position;if(kl.fromBufferAttribute(a,r),zl.fromBufferAttribute(a,s),t.distanceSqToSegment(kl,zl,jc,If)>n)return;jc.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(jc);if(!(c<e.near||c>e.far))return{distance:c,point:If.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}const Lf=new C,Df=new C;class ya extends xa{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let r=0,s=t.count;r<s;r+=2)Lf.fromBufferAttribute(t,r),Df.fromBufferAttribute(t,r+1),n[r]=r===0?0:n[r-1],n[r+1]=n[r]+Lf.distanceTo(Df);e.setAttribute("lineDistance",new ut(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class F_ extends xa{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}}class dg extends Gn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Oe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const Nf=new Ye,Ih=new va,Ya=new Li,Za=new C;class B_ extends Rt{constructor(e=new gt,t=new dg){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,r=this.matrixWorld,s=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ya.copy(n.boundingSphere),Ya.applyMatrix4(r),Ya.radius+=s,e.ray.intersectsSphere(Ya)===!1)return;Nf.copy(r).invert(),Ih.copy(e.ray).applyMatrix4(Nf);const a=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,h=n.attributes.position;if(c!==null){const d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let m=d,v=f;m<v;m++){const g=c.getX(m);Za.fromBufferAttribute(h,g),Uf(Za,g,l,r,e,t,this)}}else{const d=Math.max(0,o.start),f=Math.min(h.count,o.start+o.count);for(let m=d,v=f;m<v;m++)Za.fromBufferAttribute(h,m),Uf(Za,m,l,r,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){const a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function Uf(i,e,t,n,r,s,o){const a=Ih.distanceSqToPoint(i);if(a<t){const l=new C;Ih.closestPointToPoint(i,l),l.applyMatrix4(n);const c=r.ray.origin.distanceTo(l);if(c<r.near||c>r.far)return;s.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}class lc extends dn{constructor(e,t,n,r,s,o,a,l,c){super(e,t,n,r,s,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class _d extends dn{constructor(e,t,n=Ar,r,s,o,a=cn,l=cn,c,u=$s,h=1){if(u!==$s&&u!==ia)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:e,height:t,depth:h};super(d,r,s,o,a,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new fd(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class fg extends dn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class xd extends gt{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);const s=[],o=[],a=[],l=[],c=new C,u=new me;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let h=0,d=3;h<=t;h++,d+=3){const f=n+h/t*r;c.x=e*Math.cos(f),c.y=e*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),u.x=(o[d]/e+1)/2,u.y=(o[d+1]/e+1)/2,l.push(u.x,u.y)}for(let h=1;h<=t;h++)s.push(h,h+1,0);this.setIndex(s),this.setAttribute("position",new ut(o,3)),this.setAttribute("normal",new ut(a,3)),this.setAttribute("uv",new ut(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new xd(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class rn extends gt{constructor(e=1,t=1,n=1,r=32,s=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:s,openEnded:o,thetaStart:a,thetaLength:l};const c=this;r=Math.floor(r),s=Math.floor(s);const u=[],h=[],d=[],f=[];let m=0;const v=[],g=n/2;let p=0;M(),o===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(u),this.setAttribute("position",new ut(h,3)),this.setAttribute("normal",new ut(d,3)),this.setAttribute("uv",new ut(f,2));function M(){const _=new C,A=new C;let E=0;const w=(t-e)/n;for(let P=0;P<=s;P++){const x=[],S=P/s,R=S*(t-e)+e;for(let N=0;N<=r;N++){const F=N/r,V=F*l+a,H=Math.sin(V),L=Math.cos(V);A.x=R*H,A.y=-S*n+g,A.z=R*L,h.push(A.x,A.y,A.z),_.set(H,w,L).normalize(),d.push(_.x,_.y,_.z),f.push(F,1-S),x.push(m++)}v.push(x)}for(let P=0;P<r;P++)for(let x=0;x<s;x++){const S=v[x][P],R=v[x+1][P],N=v[x+1][P+1],F=v[x][P+1];(e>0||x!==0)&&(u.push(S,R,F),E+=3),(t>0||x!==s-1)&&(u.push(R,N,F),E+=3)}c.addGroup(p,E,0),p+=E}function y(_){const A=m,E=new me,w=new C;let P=0;const x=_===!0?e:t,S=_===!0?1:-1;for(let N=1;N<=r;N++)h.push(0,g*S,0),d.push(0,S,0),f.push(.5,.5),m++;const R=m;for(let N=0;N<=r;N++){const V=N/r*l+a,H=Math.cos(V),L=Math.sin(V);w.x=x*L,w.y=g*S,w.z=x*H,h.push(w.x,w.y,w.z),d.push(0,S,0),E.x=H*.5+.5,E.y=L*.5*S+.5,f.push(E.x,E.y),m++}for(let N=0;N<r;N++){const F=A+N,V=R+N;_===!0?u.push(V,V+1,F):u.push(V+1,V,F),P+=3}c.addGroup(p,P,_===!0?1:2),p+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new rn(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Zs extends rn{constructor(e=1,t=1,n=32,r=1,s=!1,o=0,a=Math.PI*2){super(0,e,t,n,r,s,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:s,thetaStart:o,thetaLength:a}}static fromJSON(e){return new Zs(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class cc extends gt{constructor(e=[],t=[],n=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:r};const s=[],o=[];a(r),c(n),u(),this.setAttribute("position",new ut(s,3)),this.setAttribute("normal",new ut(s.slice(),3)),this.setAttribute("uv",new ut(o,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function a(M){const y=new C,_=new C,A=new C;for(let E=0;E<t.length;E+=3)f(t[E+0],y),f(t[E+1],_),f(t[E+2],A),l(y,_,A,M)}function l(M,y,_,A){const E=A+1,w=[];for(let P=0;P<=E;P++){w[P]=[];const x=M.clone().lerp(_,P/E),S=y.clone().lerp(_,P/E),R=E-P;for(let N=0;N<=R;N++)N===0&&P===E?w[P][N]=x:w[P][N]=x.clone().lerp(S,N/R)}for(let P=0;P<E;P++)for(let x=0;x<2*(E-P)-1;x++){const S=Math.floor(x/2);x%2===0?(d(w[P][S+1]),d(w[P+1][S]),d(w[P][S])):(d(w[P][S+1]),d(w[P+1][S+1]),d(w[P+1][S]))}}function c(M){const y=new C;for(let _=0;_<s.length;_+=3)y.x=s[_+0],y.y=s[_+1],y.z=s[_+2],y.normalize().multiplyScalar(M),s[_+0]=y.x,s[_+1]=y.y,s[_+2]=y.z}function u(){const M=new C;for(let y=0;y<s.length;y+=3){M.x=s[y+0],M.y=s[y+1],M.z=s[y+2];const _=g(M)/2/Math.PI+.5,A=p(M)/Math.PI+.5;o.push(_,1-A)}m(),h()}function h(){for(let M=0;M<o.length;M+=6){const y=o[M+0],_=o[M+2],A=o[M+4],E=Math.max(y,_,A),w=Math.min(y,_,A);E>.9&&w<.1&&(y<.2&&(o[M+0]+=1),_<.2&&(o[M+2]+=1),A<.2&&(o[M+4]+=1))}}function d(M){s.push(M.x,M.y,M.z)}function f(M,y){const _=M*3;y.x=e[_+0],y.y=e[_+1],y.z=e[_+2]}function m(){const M=new C,y=new C,_=new C,A=new C,E=new me,w=new me,P=new me;for(let x=0,S=0;x<s.length;x+=9,S+=6){M.set(s[x+0],s[x+1],s[x+2]),y.set(s[x+3],s[x+4],s[x+5]),_.set(s[x+6],s[x+7],s[x+8]),E.set(o[S+0],o[S+1]),w.set(o[S+2],o[S+3]),P.set(o[S+4],o[S+5]),A.copy(M).add(y).add(_).divideScalar(3);const R=g(A);v(E,S+0,M,R),v(w,S+2,y,R),v(P,S+4,_,R)}}function v(M,y,_,A){A<0&&M.x===1&&(o[y]=M.x-1),_.x===0&&_.z===0&&(o[y]=A/2/Math.PI+.5)}function g(M){return Math.atan2(M.z,-M.x)}function p(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new cc(e.vertices,e.indices,e.radius,e.details)}}class Di{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,r=this.getPoint(0),s=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),s+=n.distanceTo(r),t.push(s),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const n=this.getLengths();let r=0;const s=n.length;let o;t?o=t:o=e*n[s-1];let a=0,l=s-1,c;for(;a<=l;)if(r=Math.floor(a+(l-a)/2),c=n[r]-o,c<0)a=r+1;else if(c>0)l=r-1;else{l=r;break}if(r=l,n[r]===o)return r/(s-1);const u=n[r],d=n[r+1]-u,f=(o-u)/d;return(r+f)/(s-1)}getTangent(e,t){let r=e-1e-4,s=e+1e-4;r<0&&(r=0),s>1&&(s=1);const o=this.getPoint(r),a=this.getPoint(s),l=t||(o.isVector2?new me:new C);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){const n=new C,r=[],s=[],o=[],a=new C,l=new Ye;for(let f=0;f<=e;f++){const m=f/e;r[f]=this.getTangentAt(m,new C)}s[0]=new C,o[0]=new C;let c=Number.MAX_VALUE;const u=Math.abs(r[0].x),h=Math.abs(r[0].y),d=Math.abs(r[0].z);u<=c&&(c=u,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(r[0],n).normalize(),s[0].crossVectors(r[0],a),o[0].crossVectors(r[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(r[f-1],r[f]),a.length()>Number.EPSILON){a.normalize();const m=Math.acos(mt(r[f-1].dot(r[f]),-1,1));s[f].applyMatrix4(l.makeRotationAxis(a,m))}o[f].crossVectors(r[f],s[f])}if(t===!0){let f=Math.acos(mt(s[0].dot(s[e]),-1,1));f/=e,r[0].dot(a.crossVectors(s[0],s[e]))>0&&(f=-f);for(let m=1;m<=e;m++)s[m].applyMatrix4(l.makeRotationAxis(r[m],f*m)),o[m].crossVectors(r[m],s[m])}return{tangents:r,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class yd extends Di{constructor(e=0,t=0,n=1,r=1,s=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new me){const n=t,r=Math.PI*2;let s=this.aEndAngle-this.aStartAngle;const o=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(o?s=0:s=r),this.aClockwise===!0&&!o&&(s===r?s=-r:s=s-r);const a=this.aStartAngle+e*s;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*u-f*h+this.aX,c=d*h+f*u+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class k_ extends yd{constructor(e,t,n,r,s,o){super(e,t,n,n,r,s,o),this.isArcCurve=!0,this.type="ArcCurve"}}function Md(){let i=0,e=0,t=0,n=0;function r(s,o,a,l){i=s,e=a,t=-3*s+3*o-2*a-l,n=2*s-2*o+a+l}return{initCatmullRom:function(s,o,a,l,c){r(o,a,c*(a-s),c*(l-o))},initNonuniformCatmullRom:function(s,o,a,l,c,u,h){let d=(o-s)/c-(a-s)/(c+u)+(a-o)/u,f=(a-o)/u-(l-o)/(u+h)+(l-a)/h;d*=u,f*=u,r(o,a,d,f)},calc:function(s){const o=s*s,a=o*s;return i+e*s+t*o+n*a}}}const Ka=new C,Yc=new Md,Zc=new Md,Kc=new Md;class z_ extends Di{constructor(e=[],t=!1,n="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new C){const n=t,r=this.points,s=r.length,o=(s-(this.closed?0:1))*e;let a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:l===0&&a===s-1&&(a=s-2,l=1);let c,u;this.closed||a>0?c=r[(a-1)%s]:(Ka.subVectors(r[0],r[1]).add(r[0]),c=Ka);const h=r[a%s],d=r[(a+1)%s];if(this.closed||a+2<s?u=r[(a+2)%s]:(Ka.subVectors(r[s-1],r[s-2]).add(r[s-1]),u=Ka),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let m=Math.pow(c.distanceToSquared(h),f),v=Math.pow(h.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(u),f);v<1e-4&&(v=1),m<1e-4&&(m=v),g<1e-4&&(g=v),Yc.initNonuniformCatmullRom(c.x,h.x,d.x,u.x,m,v,g),Zc.initNonuniformCatmullRom(c.y,h.y,d.y,u.y,m,v,g),Kc.initNonuniformCatmullRom(c.z,h.z,d.z,u.z,m,v,g)}else this.curveType==="catmullrom"&&(Yc.initCatmullRom(c.x,h.x,d.x,u.x,this.tension),Zc.initCatmullRom(c.y,h.y,d.y,u.y,this.tension),Kc.initCatmullRom(c.z,h.z,d.z,u.z,this.tension));return n.set(Yc.calc(l),Zc.calc(l),Kc.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const r=e.points[t];this.points.push(r.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const r=this.points[t];e.points.push(r.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const r=e.points[t];this.points.push(new C().fromArray(r))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Of(i,e,t,n,r){const s=(n-e)*.5,o=(r-t)*.5,a=i*i,l=i*a;return(2*t-2*n+s+o)*l+(-3*t+3*n-2*s-o)*a+s*i+t}function V_(i,e){const t=1-i;return t*t*e}function H_(i,e){return 2*(1-i)*i*e}function G_(i,e){return i*i*e}function Yo(i,e,t,n){return V_(i,e)+H_(i,t)+G_(i,n)}function W_(i,e){const t=1-i;return t*t*t*e}function X_(i,e){const t=1-i;return 3*t*t*i*e}function q_(i,e){return 3*(1-i)*i*i*e}function $_(i,e){return i*i*i*e}function Zo(i,e,t,n,r){return W_(i,e)+X_(i,t)+q_(i,n)+$_(i,r)}class pg extends Di{constructor(e=new me,t=new me,n=new me,r=new me){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new me){const n=t,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(Zo(e,r.x,s.x,o.x,a.x),Zo(e,r.y,s.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class j_ extends Di{constructor(e=new C,t=new C,n=new C,r=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new C){const n=t,r=this.v0,s=this.v1,o=this.v2,a=this.v3;return n.set(Zo(e,r.x,s.x,o.x,a.x),Zo(e,r.y,s.y,o.y,a.y),Zo(e,r.z,s.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class mg extends Di{constructor(e=new me,t=new me){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new me){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new me){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Y_ extends Di{constructor(e=new C,t=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new C){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new C){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class gg extends Di{constructor(e=new me,t=new me,n=new me){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new me){const n=t,r=this.v0,s=this.v1,o=this.v2;return n.set(Yo(e,r.x,s.x,o.x),Yo(e,r.y,s.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Z_ extends Di{constructor(e=new C,t=new C,n=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new C){const n=t,r=this.v0,s=this.v1,o=this.v2;return n.set(Yo(e,r.x,s.x,o.x),Yo(e,r.y,s.y,o.y),Yo(e,r.z,s.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class vg extends Di{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new me){const n=t,r=this.points,s=(r.length-1)*e,o=Math.floor(s),a=s-o,l=r[o===0?o:o-1],c=r[o],u=r[o>r.length-2?r.length-1:o+1],h=r[o>r.length-3?r.length-1:o+2];return n.set(Of(a,l.x,c.x,u.x,h.x),Of(a,l.y,c.y,u.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const r=e.points[t];this.points.push(r.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const r=this.points[t];e.points.push(r.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const r=e.points[t];this.points.push(new me().fromArray(r))}return this}}var Lh=Object.freeze({__proto__:null,ArcCurve:k_,CatmullRomCurve3:z_,CubicBezierCurve:pg,CubicBezierCurve3:j_,EllipseCurve:yd,LineCurve:mg,LineCurve3:Y_,QuadraticBezierCurve:gg,QuadraticBezierCurve3:Z_,SplineCurve:vg});class K_ extends Di{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Lh[n](t,e))}return this}getPoint(e,t){const n=e*this.getLength(),r=this.getCurveLengths();let s=0;for(;s<r.length;){if(r[s]>=n){const o=r[s]-n,a=this.curves[s],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}s++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let n;for(let r=0,s=this.curves;r<s.length;r++){const o=s[r],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){const u=l[c];n&&n.equals(u)||(t.push(u),n=u)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const r=e.curves[t];this.curves.push(r.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){const r=this.curves[t];e.curves.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const r=e.curves[t];this.curves.push(new Lh[r.type]().fromJSON(r))}return this}}class Ff extends K_{constructor(e){super(),this.type="Path",this.currentPoint=new me,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const n=new mg(this.currentPoint.clone(),new me(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){const s=new gg(this.currentPoint.clone(),new me(e,t),new me(n,r));return this.curves.push(s),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,s,o){const a=new pg(this.currentPoint.clone(),new me(e,t),new me(n,r),new me(s,o));return this.curves.push(a),this.currentPoint.set(s,o),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),n=new vg(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,s,o){const a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,n,r,s,o),this}absarc(e,t,n,r,s,o){return this.absellipse(e,t,n,n,r,s,o),this}ellipse(e,t,n,r,s,o,a,l){const c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(e+c,t+u,n,r,s,o,a,l),this}absellipse(e,t,n,r,s,o,a,l){const c=new yd(e,t,n,r,s,o,a,l);if(this.curves.length>0){const h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);const u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class Ks extends Ff{constructor(e){super(e),this.uuid=ii(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const r=e.holes[t];this.holes.push(r.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){const r=this.holes[t];e.holes.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const r=e.holes[t];this.holes.push(new Ff().fromJSON(r))}return this}}function J_(i,e,t=2){const n=e&&e.length,r=n?e[0]*t:i.length;let s=_g(i,0,r,t,!0);const o=[];if(!s||s.next===s.prev)return o;let a,l,c;if(n&&(s=ix(i,e,s,t)),i.length>80*t){a=1/0,l=1/0;let u=-1/0,h=-1/0;for(let d=t;d<r;d+=t){const f=i[d],m=i[d+1];f<a&&(a=f),m<l&&(l=m),f>u&&(u=f),m>h&&(h=m)}c=Math.max(u-a,h-l),c=c!==0?32767/c:0}return ua(s,o,t,a,l,c,0),o}function _g(i,e,t,n,r){let s;if(r===px(i,e,t,n)>0)for(let o=e;o<t;o+=n)s=Bf(o/n|0,i[o],i[o+1],s);else for(let o=t-n;o>=e;o-=n)s=Bf(o/n|0,i[o],i[o+1],s);return s&&Js(s,s.next)&&(da(s),s=s.next),s}function Jr(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Js(t,t.next)||Jt(t.prev,t,t.next)===0)){if(da(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function ua(i,e,t,n,r,s,o){if(!i)return;!o&&s&&lx(i,n,r,s);let a=i;for(;i.prev!==i.next;){const l=i.prev,c=i.next;if(s?ex(i,n,r,s):Q_(i)){e.push(l.i,i.i,c.i),da(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=tx(Jr(i),e),ua(i,e,t,n,r,s,2)):o===2&&nx(i,e,t,n,r,s):ua(Jr(i),e,t,n,r,s,1);break}}}function Q_(i){const e=i.prev,t=i,n=i.next;if(Jt(e,t,n)>=0)return!1;const r=e.x,s=t.x,o=n.x,a=e.y,l=t.y,c=n.y,u=Math.min(r,s,o),h=Math.min(a,l,c),d=Math.max(r,s,o),f=Math.max(a,l,c);let m=n.next;for(;m!==e;){if(m.x>=u&&m.x<=d&&m.y>=h&&m.y<=f&&Vo(r,a,s,l,o,c,m.x,m.y)&&Jt(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function ex(i,e,t,n){const r=i.prev,s=i,o=i.next;if(Jt(r,s,o)>=0)return!1;const a=r.x,l=s.x,c=o.x,u=r.y,h=s.y,d=o.y,f=Math.min(a,l,c),m=Math.min(u,h,d),v=Math.max(a,l,c),g=Math.max(u,h,d),p=Dh(f,m,e,t,n),M=Dh(v,g,e,t,n);let y=i.prevZ,_=i.nextZ;for(;y&&y.z>=p&&_&&_.z<=M;){if(y.x>=f&&y.x<=v&&y.y>=m&&y.y<=g&&y!==r&&y!==o&&Vo(a,u,l,h,c,d,y.x,y.y)&&Jt(y.prev,y,y.next)>=0||(y=y.prevZ,_.x>=f&&_.x<=v&&_.y>=m&&_.y<=g&&_!==r&&_!==o&&Vo(a,u,l,h,c,d,_.x,_.y)&&Jt(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;y&&y.z>=p;){if(y.x>=f&&y.x<=v&&y.y>=m&&y.y<=g&&y!==r&&y!==o&&Vo(a,u,l,h,c,d,y.x,y.y)&&Jt(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;_&&_.z<=M;){if(_.x>=f&&_.x<=v&&_.y>=m&&_.y<=g&&_!==r&&_!==o&&Vo(a,u,l,h,c,d,_.x,_.y)&&Jt(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function tx(i,e){let t=i;do{const n=t.prev,r=t.next.next;!Js(n,r)&&yg(n,t,t.next,r)&&ha(n,r)&&ha(r,n)&&(e.push(n.i,t.i,r.i),da(t),da(t.next),t=i=r),t=t.next}while(t!==i);return Jr(t)}function nx(i,e,t,n,r,s){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&hx(o,a)){let l=Mg(o,a);o=Jr(o,o.next),l=Jr(l,l.next),ua(o,e,t,n,r,s,0),ua(l,e,t,n,r,s,0);return}a=a.next}o=o.next}while(o!==i)}function ix(i,e,t,n){const r=[];for(let s=0,o=e.length;s<o;s++){const a=e[s]*n,l=s<o-1?e[s+1]*n:i.length,c=_g(i,a,l,n,!1);c===c.next&&(c.steiner=!0),r.push(ux(c))}r.sort(rx);for(let s=0;s<r.length;s++)t=sx(r[s],t);return t}function rx(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){const n=(i.next.y-i.y)/(i.next.x-i.x),r=(e.next.y-e.y)/(e.next.x-e.x);t=n-r}return t}function sx(i,e){const t=ox(i,e);if(!t)return e;const n=Mg(t,i);return Jr(n,n.next),Jr(t,t.next)}function ox(i,e){let t=e;const n=i.x,r=i.y;let s=-1/0,o;if(Js(i,t))return t;do{if(Js(i,t.next))return t.next;if(r<=t.y&&r>=t.next.y&&t.next.y!==t.y){const h=t.x+(r-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=n&&h>s&&(s=h,o=t.x<t.next.x?t:t.next,h===n))return o}t=t.next}while(t!==e);if(!o)return null;const a=o,l=o.x,c=o.y;let u=1/0;t=o;do{if(n>=t.x&&t.x>=l&&n!==t.x&&xg(r<c?n:s,r,l,c,r<c?s:n,r,t.x,t.y)){const h=Math.abs(r-t.y)/(n-t.x);ha(t,i)&&(h<u||h===u&&(t.x>o.x||t.x===o.x&&ax(o,t)))&&(o=t,u=h)}t=t.next}while(t!==a);return o}function ax(i,e){return Jt(i.prev,i,e.prev)<0&&Jt(e.next,i,i.next)<0}function lx(i,e,t,n){let r=i;do r.z===0&&(r.z=Dh(r.x,r.y,e,t,n)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==i);r.prevZ.nextZ=null,r.prevZ=null,cx(r)}function cx(i){let e,t=1;do{let n=i,r;i=null;let s=null;for(e=0;n;){e++;let o=n,a=0;for(let c=0;c<t&&(a++,o=o.nextZ,!!o);c++);let l=t;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(r=n,n=n.nextZ,a--):(r=o,o=o.nextZ,l--),s?s.nextZ=r:i=r,r.prevZ=s,s=r;n=o}s.nextZ=null,t*=2}while(e>1);return i}function Dh(i,e,t,n,r){return i=(i-t)*r|0,e=(e-n)*r|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function ux(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function xg(i,e,t,n,r,s,o,a){return(r-o)*(e-a)>=(i-o)*(s-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(s-a)>=(r-o)*(n-a)}function Vo(i,e,t,n,r,s,o,a){return!(i===o&&e===a)&&xg(i,e,t,n,r,s,o,a)}function hx(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!dx(i,e)&&(ha(i,e)&&ha(e,i)&&fx(i,e)&&(Jt(i.prev,i,e.prev)||Jt(i,e.prev,e))||Js(i,e)&&Jt(i.prev,i,i.next)>0&&Jt(e.prev,e,e.next)>0)}function Jt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Js(i,e){return i.x===e.x&&i.y===e.y}function yg(i,e,t,n){const r=Qa(Jt(i,e,t)),s=Qa(Jt(i,e,n)),o=Qa(Jt(t,n,i)),a=Qa(Jt(t,n,e));return!!(r!==s&&o!==a||r===0&&Ja(i,t,e)||s===0&&Ja(i,n,e)||o===0&&Ja(t,i,n)||a===0&&Ja(t,e,n))}function Ja(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Qa(i){return i>0?1:i<0?-1:0}function dx(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&yg(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function ha(i,e){return Jt(i.prev,i,i.next)<0?Jt(i,e,i.next)>=0&&Jt(i,i.prev,e)>=0:Jt(i,e,i.prev)<0||Jt(i,i.next,e)<0}function fx(i,e){let t=i,n=!1;const r=(i.x+e.x)/2,s=(i.y+e.y)/2;do t.y>s!=t.next.y>s&&t.next.y!==t.y&&r<(t.next.x-t.x)*(s-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Mg(i,e){const t=Nh(i.i,i.x,i.y),n=Nh(e.i,e.x,e.y),r=i.next,s=e.prev;return i.next=e,e.prev=i,t.next=r,r.prev=t,n.next=t,t.prev=n,s.next=n,n.prev=s,n}function Bf(i,e,t,n){const r=Nh(i,e,t);return n?(r.next=n.next,r.prev=n,n.next.prev=r,n.next=r):(r.prev=r,r.next=r),r}function da(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Nh(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function px(i,e,t,n){let r=0;for(let s=e,o=t-n;s<t;s+=n)r+=(i[o]-i[s])*(i[s+1]+i[o+1]),o=s;return r}class mx{static triangulate(e,t,n=2){return J_(e,t,n)}}class ji{static area(e){const t=e.length;let n=0;for(let r=t-1,s=0;s<t;r=s++)n+=e[r].x*e[s].y-e[s].x*e[r].y;return n*.5}static isClockWise(e){return ji.area(e)<0}static triangulateShape(e,t){const n=[],r=[],s=[];kf(e),zf(n,e);let o=e.length;t.forEach(kf);for(let l=0;l<t.length;l++)r.push(o),o+=t[l].length,zf(n,t[l]);const a=mx.triangulate(n,r);for(let l=0;l<a.length;l+=3)s.push(a.slice(l,l+3));return s}}function kf(i){const e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function zf(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}class Vl extends gt{constructor(e=new Ks([new me(.5,.5),new me(-.5,.5),new me(-.5,-.5),new me(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const n=this,r=[],s=[];for(let a=0,l=e.length;a<l;a++){const c=e[a];o(c)}this.setAttribute("position",new ut(r,3)),this.setAttribute("uv",new ut(s,2)),this.computeVertexNormals();function o(a){const l=[],c=t.curveSegments!==void 0?t.curveSegments:12,u=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1;let d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,m=t.bevelSize!==void 0?t.bevelSize:f-.1,v=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3;const p=t.extrudePath,M=t.UVGenerator!==void 0?t.UVGenerator:gx;let y,_=!1,A,E,w,P;p&&(y=p.getSpacedPoints(u),_=!0,d=!1,A=p.computeFrenetFrames(u,!1),E=new C,w=new C,P=new C),d||(g=0,f=0,m=0,v=0);const x=a.extractPoints(c);let S=x.shape;const R=x.holes;if(!ji.isClockWise(S)){S=S.reverse();for(let B=0,X=R.length;B<X;B++){const W=R[B];ji.isClockWise(W)&&(R[B]=W.reverse())}}function F(B){const W=10000000000000001e-36;let U=B[0];for(let K=1;K<=B.length;K++){const te=K%B.length,se=B[te],Re=se.x-U.x,Be=se.y-U.y,T=Re*Re+Be*Be,b=Math.max(Math.abs(se.x),Math.abs(se.y),Math.abs(U.x),Math.abs(U.y)),z=W*b*b;if(T<=z){B.splice(te,1),K--;continue}U=se}}F(S),R.forEach(F);const V=R.length,H=S;for(let B=0;B<V;B++){const X=R[B];S=S.concat(X)}function L(B,X,W){return X||console.error("THREE.ExtrudeGeometry: vec does not exist"),B.clone().addScaledVector(X,W)}const k=S.length;function D(B,X,W){let U,K,te;const se=B.x-X.x,Re=B.y-X.y,Be=W.x-B.x,T=W.y-B.y,b=se*se+Re*Re,z=se*T-Re*Be;if(Math.abs(z)>Number.EPSILON){const J=Math.sqrt(b),he=Math.sqrt(Be*Be+T*T),ie=X.x-Re/J,Ee=X.y+se/J,ve=W.x-T/he,ke=W.y+Be/he,Ne=((ve-ie)*T-(ke-Ee)*Be)/(se*T-Re*Be);U=ie+se*Ne-B.x,K=Ee+Re*Ne-B.y;const _e=U*U+K*K;if(_e<=2)return new me(U,K);te=Math.sqrt(_e/2)}else{let J=!1;se>Number.EPSILON?Be>Number.EPSILON&&(J=!0):se<-Number.EPSILON?Be<-Number.EPSILON&&(J=!0):Math.sign(Re)===Math.sign(T)&&(J=!0),J?(U=-Re,K=se,te=Math.sqrt(b)):(U=se,K=Re,te=Math.sqrt(b/2))}return new me(U/te,K/te)}const G=[];for(let B=0,X=H.length,W=X-1,U=B+1;B<X;B++,W++,U++)W===X&&(W=0),U===X&&(U=0),G[B]=D(H[B],H[W],H[U]);const q=[];let ne,ce=G.concat();for(let B=0,X=V;B<X;B++){const W=R[B];ne=[];for(let U=0,K=W.length,te=K-1,se=U+1;U<K;U++,te++,se++)te===K&&(te=0),se===K&&(se=0),ne[U]=D(W[U],W[te],W[se]);q.push(ne),ce=ce.concat(ne)}let Me;if(g===0)Me=ji.triangulateShape(H,R);else{const B=[],X=[];for(let W=0;W<g;W++){const U=W/g,K=f*Math.cos(U*Math.PI/2),te=m*Math.sin(U*Math.PI/2)+v;for(let se=0,Re=H.length;se<Re;se++){const Be=L(H[se],G[se],te);fe(Be.x,Be.y,-K),U===0&&B.push(Be)}for(let se=0,Re=V;se<Re;se++){const Be=R[se];ne=q[se];const T=[];for(let b=0,z=Be.length;b<z;b++){const J=L(Be[b],ne[b],te);fe(J.x,J.y,-K),U===0&&T.push(J)}U===0&&X.push(T)}}Me=ji.triangulateShape(B,X)}const le=Me.length,ue=m+v;for(let B=0;B<k;B++){const X=d?L(S[B],ce[B],ue):S[B];_?(w.copy(A.normals[0]).multiplyScalar(X.x),E.copy(A.binormals[0]).multiplyScalar(X.y),P.copy(y[0]).add(w).add(E),fe(P.x,P.y,P.z)):fe(X.x,X.y,0)}for(let B=1;B<=u;B++)for(let X=0;X<k;X++){const W=d?L(S[X],ce[X],ue):S[X];_?(w.copy(A.normals[B]).multiplyScalar(W.x),E.copy(A.binormals[B]).multiplyScalar(W.y),P.copy(y[B]).add(w).add(E),fe(P.x,P.y,P.z)):fe(W.x,W.y,h/u*B)}for(let B=g-1;B>=0;B--){const X=B/g,W=f*Math.cos(X*Math.PI/2),U=m*Math.sin(X*Math.PI/2)+v;for(let K=0,te=H.length;K<te;K++){const se=L(H[K],G[K],U);fe(se.x,se.y,h+W)}for(let K=0,te=R.length;K<te;K++){const se=R[K];ne=q[K];for(let Re=0,Be=se.length;Re<Be;Re++){const T=L(se[Re],ne[Re],U);_?fe(T.x,T.y+y[u-1].y,y[u-1].x+W):fe(T.x,T.y,h+W)}}}Y(),ee();function Y(){const B=r.length/3;if(d){let X=0,W=k*X;for(let U=0;U<le;U++){const K=Me[U];ge(K[2]+W,K[1]+W,K[0]+W)}X=u+g*2,W=k*X;for(let U=0;U<le;U++){const K=Me[U];ge(K[0]+W,K[1]+W,K[2]+W)}}else{for(let X=0;X<le;X++){const W=Me[X];ge(W[2],W[1],W[0])}for(let X=0;X<le;X++){const W=Me[X];ge(W[0]+k*u,W[1]+k*u,W[2]+k*u)}}n.addGroup(B,r.length/3-B,0)}function ee(){const B=r.length/3;let X=0;oe(H,X),X+=H.length;for(let W=0,U=R.length;W<U;W++){const K=R[W];oe(K,X),X+=K.length}n.addGroup(B,r.length/3-B,1)}function oe(B,X){let W=B.length;for(;--W>=0;){const U=W;let K=W-1;K<0&&(K=B.length-1);for(let te=0,se=u+g*2;te<se;te++){const Re=k*te,Be=k*(te+1),T=X+U+Re,b=X+K+Re,z=X+K+Be,J=X+U+Be;Pe(T,b,z,J)}}}function fe(B,X,W){l.push(B),l.push(X),l.push(W)}function ge(B,X,W){Te(B),Te(X),Te(W);const U=r.length/3,K=M.generateTopUV(n,r,U-3,U-2,U-1);O(K[0]),O(K[1]),O(K[2])}function Pe(B,X,W,U){Te(B),Te(X),Te(U),Te(X),Te(W),Te(U);const K=r.length/3,te=M.generateSideWallUV(n,r,K-6,K-3,K-2,K-1);O(te[0]),O(te[1]),O(te[3]),O(te[1]),O(te[2]),O(te[3])}function Te(B){r.push(l[B*3+0]),r.push(l[B*3+1]),r.push(l[B*3+2])}function O(B){s.push(B.x),s.push(B.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return vx(t,n,e)}static fromJSON(e,t){const n=[];for(let s=0,o=e.shapes.length;s<o;s++){const a=t[e.shapes[s]];n.push(a)}const r=e.options.extrudePath;return r!==void 0&&(e.options.extrudePath=new Lh[r.type]().fromJSON(r)),new Vl(n,e.options)}}const gx={generateTopUV:function(i,e,t,n,r){const s=e[t*3],o=e[t*3+1],a=e[n*3],l=e[n*3+1],c=e[r*3],u=e[r*3+1];return[new me(s,o),new me(a,l),new me(c,u)]},generateSideWallUV:function(i,e,t,n,r,s){const o=e[t*3],a=e[t*3+1],l=e[t*3+2],c=e[n*3],u=e[n*3+1],h=e[n*3+2],d=e[r*3],f=e[r*3+1],m=e[r*3+2],v=e[s*3],g=e[s*3+1],p=e[s*3+2];return Math.abs(a-u)<Math.abs(o-c)?[new me(o,1-l),new me(c,1-h),new me(d,1-m),new me(v,1-p)]:[new me(a,1-l),new me(u,1-h),new me(f,1-m),new me(g,1-p)]}};function vx(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,r=i.length;n<r;n++){const s=i[n];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class an extends cc{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(r,s,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new an(e.radius,e.detail)}}class Sd extends gt{constructor(e=[new me(0,-.5),new me(.5,0),new me(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=mt(r,0,Math.PI*2);const s=[],o=[],a=[],l=[],c=[],u=1/t,h=new C,d=new me,f=new C,m=new C,v=new C;let g=0,p=0;for(let M=0;M<=e.length-1;M++)switch(M){case 0:g=e[M+1].x-e[M].x,p=e[M+1].y-e[M].y,f.x=p*1,f.y=-g,f.z=p*0,v.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:l.push(v.x,v.y,v.z);break;default:g=e[M+1].x-e[M].x,p=e[M+1].y-e[M].y,f.x=p*1,f.y=-g,f.z=p*0,m.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),l.push(f.x,f.y,f.z),v.copy(m)}for(let M=0;M<=t;M++){const y=n+M*u*r,_=Math.sin(y),A=Math.cos(y);for(let E=0;E<=e.length-1;E++){h.x=e[E].x*_,h.y=e[E].y,h.z=e[E].x*A,o.push(h.x,h.y,h.z),d.x=M/t,d.y=E/(e.length-1),a.push(d.x,d.y);const w=l[3*E+0]*_,P=l[3*E+1],x=l[3*E+0]*A;c.push(w,P,x)}}for(let M=0;M<t;M++)for(let y=0;y<e.length-1;y++){const _=y+M*e.length,A=_,E=_+e.length,w=_+e.length+1,P=_+1;s.push(A,E,P),s.push(w,P,E)}this.setIndex(s),this.setAttribute("position",new ut(o,3)),this.setAttribute("uv",new ut(a,2)),this.setAttribute("normal",new ut(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Sd(e.points,e.segments,e.phiStart,e.phiLength)}}class wd extends cc{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],r=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,r,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new wd(e.radius,e.detail)}}class ni extends gt{constructor(e=1,t=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};const s=e/2,o=t/2,a=Math.floor(n),l=Math.floor(r),c=a+1,u=l+1,h=e/a,d=t/l,f=[],m=[],v=[],g=[];for(let p=0;p<u;p++){const M=p*d-o;for(let y=0;y<c;y++){const _=y*h-s;m.push(_,-M,0),v.push(0,0,1),g.push(y/a),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let M=0;M<a;M++){const y=M+c*p,_=M+c*(p+1),A=M+1+c*(p+1),E=M+1+c*p;f.push(y,_,E),f.push(_,A,E)}this.setIndex(f),this.setAttribute("position",new ut(m,3)),this.setAttribute("normal",new ut(v,3)),this.setAttribute("uv",new ut(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ni(e.width,e.height,e.widthSegments,e.heightSegments)}}class Ma extends gt{constructor(e=.5,t=1,n=32,r=1,s=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:s,thetaLength:o},n=Math.max(3,n),r=Math.max(1,r);const a=[],l=[],c=[],u=[];let h=e;const d=(t-e)/r,f=new C,m=new me;for(let v=0;v<=r;v++){for(let g=0;g<=n;g++){const p=s+g/n*o;f.x=h*Math.cos(p),f.y=h*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),m.x=(f.x/t+1)/2,m.y=(f.y/t+1)/2,u.push(m.x,m.y)}h+=d}for(let v=0;v<r;v++){const g=v*(n+1);for(let p=0;p<n;p++){const M=p+g,y=M,_=M+n+1,A=M+n+2,E=M+1;a.push(y,_,E),a.push(_,A,E)}}this.setIndex(a),this.setAttribute("position",new ut(l,3)),this.setAttribute("normal",new ut(c,3)),this.setAttribute("uv",new ut(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ma(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class uc extends gt{constructor(e=new Ks([new me(0,.5),new me(-.5,-.5),new me(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};const n=[],r=[],s=[],o=[];let a=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let u=0;u<e.length;u++)c(e[u]),this.addGroup(a,l,u),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new ut(r,3)),this.setAttribute("normal",new ut(s,3)),this.setAttribute("uv",new ut(o,2));function c(u){const h=r.length/3,d=u.extractPoints(t);let f=d.shape;const m=d.holes;ji.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,p=m.length;g<p;g++){const M=m[g];ji.isClockWise(M)===!0&&(m[g]=M.reverse())}const v=ji.triangulateShape(f,m);for(let g=0,p=m.length;g<p;g++){const M=m[g];f=f.concat(M)}for(let g=0,p=f.length;g<p;g++){const M=f[g];r.push(M.x,M.y,0),s.push(0,0,1),o.push(M.x,M.y)}for(let g=0,p=v.length;g<p;g++){const M=v[g],y=M[0]+h,_=M[1]+h,A=M[2]+h;n.push(y,_,A),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes;return _x(t,e)}static fromJSON(e,t){const n=[];for(let r=0,s=e.shapes.length;r<s;r++){const o=t[e.shapes[r]];n.push(o)}return new uc(n,e.curveSegments)}}function _x(i,e){if(e.shapes=[],Array.isArray(i))for(let t=0,n=i.length;t<n;t++){const r=i[t];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e}class oi extends gt{constructor(e=1,t=32,n=16,r=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:s,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const u=[],h=new C,d=new C,f=[],m=[],v=[],g=[];for(let p=0;p<=n;p++){const M=[],y=p/n;let _=0;p===0&&o===0?_=.5/t:p===n&&l===Math.PI&&(_=-.5/t);for(let A=0;A<=t;A++){const E=A/t;h.x=-e*Math.cos(r+E*s)*Math.sin(o+y*a),h.y=e*Math.cos(o+y*a),h.z=e*Math.sin(r+E*s)*Math.sin(o+y*a),m.push(h.x,h.y,h.z),d.copy(h).normalize(),v.push(d.x,d.y,d.z),g.push(E+_,1-y),M.push(c++)}u.push(M)}for(let p=0;p<n;p++)for(let M=0;M<t;M++){const y=u[p][M+1],_=u[p][M],A=u[p+1][M],E=u[p+1][M+1];(p!==0||o>0)&&f.push(y,_,E),(p!==n-1||l<Math.PI)&&f.push(_,A,E)}this.setIndex(f),this.setAttribute("position",new ut(m,3)),this.setAttribute("normal",new ut(v,3)),this.setAttribute("uv",new ut(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new oi(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Qs extends gt{constructor(e=1,t=.4,n=12,r=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:s},n=Math.floor(n),r=Math.floor(r);const o=[],a=[],l=[],c=[],u=new C,h=new C,d=new C;for(let f=0;f<=n;f++)for(let m=0;m<=r;m++){const v=m/r*s,g=f/n*Math.PI*2;h.x=(e+t*Math.cos(g))*Math.cos(v),h.y=(e+t*Math.cos(g))*Math.sin(v),h.z=t*Math.sin(g),a.push(h.x,h.y,h.z),u.x=e*Math.cos(v),u.y=e*Math.sin(v),d.subVectors(h,u).normalize(),l.push(d.x,d.y,d.z),c.push(m/r),c.push(f/n)}for(let f=1;f<=n;f++)for(let m=1;m<=r;m++){const v=(r+1)*f+m-1,g=(r+1)*(f-1)+m-1,p=(r+1)*(f-1)+m,M=(r+1)*f+m;o.push(v,g,M),o.push(g,p,M)}this.setIndex(o),this.setAttribute("position",new ut(a,3)),this.setAttribute("normal",new ut(l,3)),this.setAttribute("uv",new ut(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Qs(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class Tr extends Gn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Oe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Oe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ac,this.normalScale=new me(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Ni extends Tr{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new me(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return mt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Oe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Oe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Oe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class xx extends Gn{constructor(e){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Oe(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Oe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ac,this.normalScale=new me(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.gradientMap=e.gradientMap,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}class yx extends Gn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Dv,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Mx extends Gn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}function el(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Sx(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function wx(i){function e(r,s){return i[r]-i[s]}const t=i.length,n=new Array(t);for(let r=0;r!==t;++r)n[r]=r;return n.sort(e),n}function Vf(i,e,t){const n=i.length,r=new i.constructor(n);for(let s=0,o=0;o!==n;++s){const a=t[s]*e;for(let l=0;l!==e;++l)r[o++]=i[a+l]}return r}function Sg(i,e,t,n){let r=1,s=i[0];for(;s!==void 0&&s[n]===void 0;)s=i[r++];if(s===void 0)return;let o=s[n];if(o!==void 0)if(Array.isArray(o))do o=s[n],o!==void 0&&(e.push(s.time),t.push(...o)),s=i[r++];while(s!==void 0);else if(o.toArray!==void 0)do o=s[n],o!==void 0&&(e.push(s.time),o.toArray(t,t.length)),s=i[r++];while(s!==void 0);else do o=s[n],o!==void 0&&(e.push(s.time),t.push(o)),s=i[r++];while(s!==void 0)}class Sa{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,r=t[n],s=t[n-1];e:{t:{let o;n:{i:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=r,r=t[++n],e<r)break t}o=t.length;break n}if(!(e>=s)){const a=t[1];e<a&&(n=2,s=a);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(r=s,s=t[--n-1],e>=s)break t}o=n,n=0;break n}break e}for(;n<o;){const a=n+o>>>1;e<t[a]?o=a:n=a+1}if(r=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,r)}return this.interpolate_(n,s,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,s=e*r;for(let o=0;o!==r;++o)t[o]=n[s+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class bx extends Sa{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ds,endingEnd:Ds}}intervalChanged_(e,t,n){const r=this.parameterPositions;let s=e-2,o=e+1,a=r[s],l=r[o];if(a===void 0)switch(this.getSettings_().endingStart){case Ns:s=e,a=2*t-n;break;case Ul:s=r.length-2,a=t+r[s]-r[s+1];break;default:s=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Ns:o=e,l=2*n-t;break;case Ul:o=1,l=n+r[1]-r[0];break;default:o=e-1,l=t}const c=(n-t)*.5,u=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=s*u,this._offsetNext=o*u}interpolate_(e,t,n,r){const s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-t)/(r-t),v=m*m,g=v*m,p=-d*g+2*d*v-d*m,M=(1+d)*g+(-1.5-2*d)*v+(-.5+d)*m+1,y=(-1-f)*g+(1.5+f)*v+.5*m,_=f*g-f*v;for(let A=0;A!==a;++A)s[A]=p*o[u+A]+M*o[c+A]+y*o[l+A]+_*o[h+A];return s}}class wg extends Sa{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){const s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=(n-t)/(r-t),h=1-u;for(let d=0;d!==a;++d)s[d]=o[c+d]*h+o[l+d]*u;return s}}class Tx extends Sa{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}}class _i{constructor(e,t,n,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=el(t,this.TimeBufferType),this.values=el(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:el(e.times,Array),values:el(e.values,Array)};const r=e.getInterpolation();r!==e.DefaultInterpolation&&(n.interpolation=r)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Tx(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new wg(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new bx(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case ra:t=this.InterpolantFactoryMethodDiscrete;break;case sa:t=this.InterpolantFactoryMethodLinear;break;case Sc:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ra;case this.InterpolantFactoryMethodLinear:return sa;case this.InterpolantFactoryMethodSmooth:return Sc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){const n=this.times,r=n.length;let s=0,o=r-1;for(;s!==r&&n[s]<e;)++s;for(;o!==-1&&n[o]>t;)--o;if(++o,s!==0||o!==r){s>=o&&(o=Math.max(o,1),s=o-1);const a=this.getValueSize();this.times=n.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,r=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==s;a++){const l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(r!==void 0&&Sx(r))for(let a=0,l=r.length;a!==l;++a){const c=r[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Sc,s=e.length-1;let o=1;for(let a=1;a<s;++a){let l=!1;const c=e[a],u=e[a+1];if(c!==u&&(a!==1||c!==e[0]))if(r)l=!0;else{const h=a*n,d=h-n,f=h+n;for(let m=0;m!==n;++m){const v=t[h+m];if(v!==t[d+m]||v!==t[f+m]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];const h=a*n,d=o*n;for(let f=0;f!==n;++f)t[d+f]=t[h+f]}++o}}if(s>0){e[o]=e[s];for(let a=s*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}}_i.prototype.ValueTypeName="";_i.prototype.TimeBufferType=Float32Array;_i.prototype.ValueBufferType=Float32Array;_i.prototype.DefaultInterpolation=sa;class uo extends _i{constructor(e,t,n){super(e,t,n)}}uo.prototype.ValueTypeName="bool";uo.prototype.ValueBufferType=Array;uo.prototype.DefaultInterpolation=ra;uo.prototype.InterpolantFactoryMethodLinear=void 0;uo.prototype.InterpolantFactoryMethodSmooth=void 0;class bg extends _i{constructor(e,t,n,r){super(e,t,n,r)}}bg.prototype.ValueTypeName="color";class eo extends _i{constructor(e,t,n,r){super(e,t,n,r)}}eo.prototype.ValueTypeName="number";class Ex extends Sa{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){const s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(r-t);let c=e*a;for(let u=c+a;c!==u;c+=4)Je.slerpFlat(s,0,o,c-a,o,c,l);return s}}class tr extends _i{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Ex(this.times,this.values,this.getValueSize(),e)}}tr.prototype.ValueTypeName="quaternion";tr.prototype.InterpolantFactoryMethodSmooth=void 0;class ho extends _i{constructor(e,t,n){super(e,t,n)}}ho.prototype.ValueTypeName="string";ho.prototype.ValueBufferType=Array;ho.prototype.DefaultInterpolation=ra;ho.prototype.InterpolantFactoryMethodLinear=void 0;ho.prototype.InterpolantFactoryMethodSmooth=void 0;class nr extends _i{constructor(e,t,n,r){super(e,t,n,r)}}nr.prototype.ValueTypeName="vector";class to{constructor(e="",t=-1,n=[],r=hd){this.name=e,this.tracks=n,this.duration=t,this.blendMode=r,this.uuid=ii(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){const t=[],n=e.tracks,r=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(Rx(n[o]).scale(r));const s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s.userData=JSON.parse(e.userData||"{}"),s}static toJSON(e){const t=[],n=e.tracks,r={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let s=0,o=n.length;s!==o;++s)t.push(_i.toJSON(n[s]));return r}static CreateFromMorphTargetSequence(e,t,n,r){const s=t.length,o=[];for(let a=0;a<s;a++){let l=[],c=[];l.push((a+s-1)%s,a,(a+1)%s),c.push(0,1,0);const u=wx(l);l=Vf(l,1,u),c=Vf(c,1,u),!r&&l[0]===0&&(l.push(s),c.push(c[0])),o.push(new eo(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){const r=e;n=r.geometry&&r.geometry.animations||r.animations}for(let r=0;r<n.length;r++)if(n[r].name===t)return n[r];return null}static CreateClipsFromMorphTargetSequences(e,t,n){const r={},s=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){const c=e[a],u=c.name.match(s);if(u&&u.length>1){const h=u[1];let d=r[h];d||(r[h]=d=[]),d.push(c)}}const o=[];for(const a in r)o.push(this.CreateFromMorphTargetSequence(a,r[a],t,n));return o}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(h,d,f,m,v){if(f.length!==0){const g=[],p=[];Sg(f,g,p,m),g.length!==0&&v.push(new h(d,g,p))}},r=[],s=e.name||"default",o=e.fps||30,a=e.blendMode;let l=e.length||-1;const c=e.hierarchy||[];for(let h=0;h<c.length;h++){const d=c[h].keys;if(!(!d||d.length===0))if(d[0].morphTargets){const f={};let m;for(m=0;m<d.length;m++)if(d[m].morphTargets)for(let v=0;v<d[m].morphTargets.length;v++)f[d[m].morphTargets[v]]=-1;for(const v in f){const g=[],p=[];for(let M=0;M!==d[m].morphTargets.length;++M){const y=d[m];g.push(y.time),p.push(y.morphTarget===v?1:0)}r.push(new eo(".morphTargetInfluence["+v+"]",g,p))}l=f.length*o}else{const f=".bones["+t[h].name+"]";n(nr,f+".position",d,"pos",r),n(tr,f+".quaternion",d,"rot",r),n(nr,f+".scale",d,"scl",r)}}return r.length===0?null:new this(s,l,r,a)}resetDuration(){const e=this.tracks;let t=0;for(let n=0,r=e.length;n!==r;++n){const s=this.tracks[n];t=Math.max(t,s.times[s.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){const e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());const t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}}function Ax(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return eo;case"vector":case"vector2":case"vector3":case"vector4":return nr;case"color":return bg;case"quaternion":return tr;case"bool":case"boolean":return uo;case"string":return ho}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function Rx(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const e=Ax(i.type);if(i.times===void 0){const t=[],n=[];Sg(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}const Yi={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};class Cx{constructor(e,t,n){const r=this;let s=!1,o=0,a=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(u){a++,s===!1&&r.onStart!==void 0&&r.onStart(u,o,a),s=!0},this.itemEnd=function(u){o++,r.onProgress!==void 0&&r.onProgress(u,o,a),o===a&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(u){r.onError!==void 0&&r.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){const h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=c.length;h<d;h+=2){const f=c[h],m=c[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}}const Px=new Cx;class fo{constructor(e){this.manager=e!==void 0?e:Px,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(r,s){n.load(e,r,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}}fo.DEFAULT_MATERIAL_NAME="__DEFAULT";const Hi={};class Ix extends Error{constructor(e,t){super(e),this.response=t}}class Tg extends fo{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,r){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const s=Yi.get(`file:${e}`);if(s!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0),s;if(Hi[e]!==void 0){Hi[e].push({onLoad:t,onProgress:n,onError:r});return}Hi[e]=[],Hi[e].push({onLoad:t,onProgress:n,onError:r});const o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const u=Hi[e],h=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,m=f!==0;let v=0;const g=new ReadableStream({start(p){M();function M(){h.read().then(({done:y,value:_})=>{if(y)p.close();else{v+=_.byteLength;const A=new ProgressEvent("progress",{lengthComputable:m,loaded:v,total:f});for(let E=0,w=u.length;E<w;E++){const P=u[E];P.onProgress&&P.onProgress(A)}p.enqueue(_),M()}},y=>{p.error(y)})}}});return new Response(g)}else throw new Ix(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,a));case"json":return c.json();default:if(a==="")return c.text();{const h=/charset="?([^;"\s]*)"?/i.exec(a),d=h&&h[1]?h[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(m=>f.decode(m))}}}).then(c=>{Yi.add(`file:${e}`,c);const u=Hi[e];delete Hi[e];for(let h=0,d=u.length;h<d;h++){const f=u[h];f.onLoad&&f.onLoad(c)}}).catch(c=>{const u=Hi[e];if(u===void 0)throw this.manager.itemError(e),c;delete Hi[e];for(let h=0,d=u.length;h<d;h++){const f=u[h];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}const Ms=new WeakMap;class Eg extends fo{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const s=this,o=Yi.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)s.manager.itemStart(e),setTimeout(function(){t&&t(o),s.manager.itemEnd(e)},0);else{let h=Ms.get(o);h===void 0&&(h=[],Ms.set(o,h)),h.push({onLoad:t,onError:r})}return o}const a=oa("img");function l(){u(),t&&t(this);const h=Ms.get(this)||[];for(let d=0;d<h.length;d++){const f=h[d];f.onLoad&&f.onLoad(this)}Ms.delete(this),s.manager.itemEnd(e)}function c(h){u(),r&&r(h),Yi.remove(`image:${e}`);const d=Ms.get(this)||[];for(let f=0;f<d.length;f++){const m=d[f];m.onError&&m.onError(h)}Ms.delete(this),s.manager.itemError(e),s.manager.itemEnd(e)}function u(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Yi.add(`image:${e}`,a),s.manager.itemStart(e),a.src=e,a}}class Lx extends fo{constructor(e){super(e)}load(e,t,n,r){const s=new dn,o=new Eg(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){s.image=a,s.needsUpdate=!0,t!==void 0&&t(s)},n,r),s}}class hc extends Rt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Oe(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class Dx extends hc{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Oe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Jc=new Ye,Hf=new C,Gf=new C;class bd{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new me(512,512),this.mapType=mi,this.map=null,this.mapPass=null,this.matrix=new Ye,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new vd,this._frameExtents=new me(1,1),this._viewportCount=1,this._viewports=[new Nt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;Hf.setFromMatrixPosition(e.matrixWorld),t.position.copy(Hf),Gf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Gf),t.updateMatrixWorld(),Jc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Jc,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Jc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class Nx extends bd{constructor(){super(new Cn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){const t=this.camera,n=js*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,s=e.distance||t.far;(n!==t.fov||r!==t.aspect||s!==t.far)&&(t.fov=n,t.aspect=r,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}}class Ux extends hc{constructor(e,t,n=0,r=Math.PI/3,s=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.target=new Rt,this.distance=n,this.angle=r,this.penumbra=s,this.decay=o,this.map=null,this.shadow=new Nx}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const Wf=new Ye,Io=new C,Qc=new C;class Ox extends bd{constructor(){super(new Cn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new me(4,2),this._viewportCount=6,this._viewports=[new Nt(2,1,1,1),new Nt(0,1,1,1),new Nt(3,1,1,1),new Nt(1,1,1,1),new Nt(3,0,1,1),new Nt(1,0,1,1)],this._cubeDirections=[new C(1,0,0),new C(-1,0,0),new C(0,0,1),new C(0,0,-1),new C(0,1,0),new C(0,-1,0)],this._cubeUps=[new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,0,1),new C(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,r=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),Io.setFromMatrixPosition(e.matrixWorld),n.position.copy(Io),Qc.copy(n.position),Qc.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Qc),n.updateMatrixWorld(),r.makeTranslation(-Io.x,-Io.y,-Io.z),Wf.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Wf,n.coordinateSystem,n.reversedDepth)}}class Ag extends hc{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=r,this.shadow=new Ox}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class dc extends og{constructor(e=-1,t=1,n=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=n-e,o=n+e,a=r+t,l=r-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,o=s+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Fx extends bd{constructor(){super(new dc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Uh extends hc{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.target=new Rt,this.shadow=new Fx}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Ko{static extractUrlBase(e){const t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}}const eu=new WeakMap;class Bx extends fo{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,r){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const s=this,o=Yi.get(`image-bitmap:${e}`);if(o!==void 0){if(s.manager.itemStart(e),o.then){o.then(c=>{if(eu.has(o)===!0)r&&r(eu.get(o)),s.manager.itemError(e),s.manager.itemEnd(e);else return t&&t(c),s.manager.itemEnd(e),c});return}return setTimeout(function(){t&&t(o),s.manager.itemEnd(e)},0),o}const a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;const l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(c){return Yi.add(`image-bitmap:${e}`,c),t&&t(c),s.manager.itemEnd(e),c}).catch(function(c){r&&r(c),eu.set(l,c),Yi.remove(`image-bitmap:${e}`),s.manager.itemError(e),s.manager.itemEnd(e)});Yi.add(`image-bitmap:${e}`,l),s.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}class kx extends Cn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}class zx{constructor(e,t,n){this.binding=e,this.valueSize=n;let r,s,o;switch(t){case"quaternion":r=this._slerp,s=this._slerpAdditive,o=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":r=this._select,s=this._select,o=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:r=this._lerp,s=this._lerpAdditive,o=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=r,this._mixBufferRegionAdditive=s,this._setIdentity=o,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){const n=this.buffer,r=this.valueSize,s=e*r+r;let o=this.cumulativeWeight;if(o===0){for(let a=0;a!==r;++a)n[s+a]=n[a];o=t}else{o+=t;const a=t/o;this._mixBufferRegion(n,s,0,a,r)}this.cumulativeWeight=o}accumulateAdditive(e){const t=this.buffer,n=this.valueSize,r=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,r,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){const t=this.valueSize,n=this.buffer,r=e*t+t,s=this.cumulativeWeight,o=this.cumulativeWeightAdditive,a=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){const l=t*this._origIndex;this._mixBufferRegion(n,r,l,1-s,t)}o>0&&this._mixBufferRegionAdditive(n,r,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(n[l]!==n[l+t]){a.setValue(n,r);break}}saveOriginalState(){const e=this.binding,t=this.buffer,n=this.valueSize,r=n*this._origIndex;e.getValue(t,r);for(let s=n,o=r;s!==o;++s)t[s]=t[r+s%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){const e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){const e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){const e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,r,s){if(r>=.5)for(let o=0;o!==s;++o)e[t+o]=e[n+o]}_slerp(e,t,n,r){Je.slerpFlat(e,t,e,t,e,n,r)}_slerpAdditive(e,t,n,r,s){const o=this._workIndex*s;Je.multiplyQuaternionsFlat(e,o,e,t,e,n),Je.slerpFlat(e,t,e,t,e,o,r)}_lerp(e,t,n,r,s){const o=1-r;for(let a=0;a!==s;++a){const l=t+a;e[l]=e[l]*o+e[n+a]*r}}_lerpAdditive(e,t,n,r,s){for(let o=0;o!==s;++o){const a=t+o;e[a]=e[a]+e[n+o]*r}}}const Td="\\[\\]\\.:\\/",Vx=new RegExp("["+Td+"]","g"),Ed="[^"+Td+"]",Hx="[^"+Td.replace("\\.","")+"]",Gx=/((?:WC+[\/:])*)/.source.replace("WC",Ed),Wx=/(WCOD+)?/.source.replace("WCOD",Hx),Xx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ed),qx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ed),$x=new RegExp("^"+Gx+Wx+Xx+qx+"$"),jx=["material","materials","bones","map"];class Yx{constructor(e,t,n){const r=n||Ot.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=n.length;r!==s;++r)n[r].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class Ot{constructor(e,t,n){this.path=t,this.parsedPath=n||Ot.parseTrackName(t),this.node=Ot.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new Ot.Composite(e,t,n):new Ot(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Vx,"")}static parseTrackName(e){const t=$x.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){const s=n.nodeName.substring(r+1);jx.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){const n=function(s){for(let o=0;o<s.length;o++){const a=s[o];if(a.name===t||a.uuid===t)return a;const l=n(a.children);if(l)return l}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,n=t.objectName,r=t.propertyName;let s=t.propertyIndex;if(e||(e=Ot.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}const o=e[r];if(o===void 0){const c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+r+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}Ot.Composite=Yx;Ot.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ot.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ot.prototype.GetterByBindingType=[Ot.prototype._getValue_direct,Ot.prototype._getValue_array,Ot.prototype._getValue_arrayElement,Ot.prototype._getValue_toArray];Ot.prototype.SetterByBindingTypeAndVersioning=[[Ot.prototype._setValue_direct,Ot.prototype._setValue_direct_setNeedsUpdate,Ot.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ot.prototype._setValue_array,Ot.prototype._setValue_array_setNeedsUpdate,Ot.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ot.prototype._setValue_arrayElement,Ot.prototype._setValue_arrayElement_setNeedsUpdate,Ot.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ot.prototype._setValue_fromArray,Ot.prototype._setValue_fromArray_setNeedsUpdate,Ot.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class Zx{constructor(e,t,n=null,r=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=r;const s=t.tracks,o=s.length,a=new Array(o),l={endingStart:Ds,endingEnd:Ds};for(let c=0;c!==o;++c){const u=s[c].createInterpolant(null);a[c]=u,u.settings=l}this._interpolantSettings=l,this._interpolants=a,this._propertyBindings=new Array(o),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=Cv,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){const r=this._clip.duration,s=e._clip.duration,o=s/r,a=r/s;e.warp(1,o,t),this.warp(a,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){const e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){const r=this._mixer,s=r.time,o=this.timeScale;let a=this._timeScaleInterpolant;a===null&&(a=r._lendControlInterpolant(),this._timeScaleInterpolant=a);const l=a.parameterPositions,c=a.sampleValues;return l[0]=s,l[1]=s+n,c[0]=e/o,c[1]=t/o,this}stopWarping(){const e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,r){if(!this.enabled){this._updateWeight(e);return}const s=this._startTime;if(s!==null){const l=(e-s)*n;l<0||n===0?t=0:(this._startTime=null,t=n*l)}t*=this._updateTimeScale(e);const o=this._updateTime(t),a=this._updateWeight(e);if(a>0){const l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case Iv:for(let u=0,h=l.length;u!==h;++u)l[u].evaluate(o),c[u].accumulateAdditive(a);break;case hd:default:for(let u=0,h=l.length;u!==h;++u)l[u].evaluate(o),c[u].accumulate(r,a)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;const n=this._weightInterpolant;if(n!==null){const r=n.evaluate(e)[0];t*=r,e>n.parameterPositions[1]&&(this.stopFading(),r===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;const n=this._timeScaleInterpolant;if(n!==null){const r=n.evaluate(e)[0];t*=r,e>n.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t)}}return this._effectiveTimeScale=t,t}_updateTime(e){const t=this._clip.duration,n=this.loop;let r=this.time+e,s=this._loopCount;const o=n===Pv;if(e===0)return s===-1?r:o&&(s&1)===1?t-r:r;if(n===Km){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(r>=t)r=t;else if(r<0)r=0;else{this.time=r;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=r,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(s===-1&&(e>=0?(s=0,this._setEndings(!0,this.repetitions===0,o)):this._setEndings(this.repetitions===0,!0,o)),r>=t||r<0){const a=Math.floor(r/t);r-=t*a,s+=Math.abs(a);const l=this.repetitions-s;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,r=e>0?t:0,this.time=r,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){const c=e<0;this._setEndings(c,!c,o)}else this._setEndings(!1,!1,o);this._loopCount=s,this.time=r,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:a})}}else this.time=r;if(o&&(s&1)===1)return t-r}return r}_setEndings(e,t,n){const r=this._interpolantSettings;n?(r.endingStart=Ns,r.endingEnd=Ns):(e?r.endingStart=this.zeroSlopeAtStart?Ns:Ds:r.endingStart=Ul,t?r.endingEnd=this.zeroSlopeAtEnd?Ns:Ds:r.endingEnd=Ul)}_scheduleFading(e,t,n){const r=this._mixer,s=r.time;let o=this._weightInterpolant;o===null&&(o=r._lendControlInterpolant(),this._weightInterpolant=o);const a=o.parameterPositions,l=o.sampleValues;return a[0]=s,l[0]=t,a[1]=s+e,l[1]=n,this}}const Kx=new Float32Array(1);class Jx extends es{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){const n=e._localRoot||this._root,r=e._clip.tracks,s=r.length,o=e._propertyBindings,a=e._interpolants,l=n.uuid,c=this._bindingsByRootAndName;let u=c[l];u===void 0&&(u={},c[l]=u);for(let h=0;h!==s;++h){const d=r[h],f=d.name;let m=u[f];if(m!==void 0)++m.referenceCount,o[h]=m;else{if(m=o[h],m!==void 0){m._cacheIndex===null&&(++m.referenceCount,this._addInactiveBinding(m,l,f));continue}const v=t&&t._propertyBindings[h].binding.parsedPath;m=new zx(Ot.create(n,f,v),d.ValueTypeName,d.getValueSize()),++m.referenceCount,this._addInactiveBinding(m,l,f),o[h]=m}a[h].resultBuffer=m.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){const n=(e._localRoot||this._root).uuid,r=e._clip.uuid,s=this._actionsByClip[r];this._bindAction(e,s&&s.knownActions[0]),this._addInactiveAction(e,r,n)}const t=e._propertyBindings;for(let n=0,r=t.length;n!==r;++n){const s=t[n];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){const t=e._propertyBindings;for(let n=0,r=t.length;n!==r;++n){const s=t[n];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;const e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){const t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){const r=this._actions,s=this._actionsByClip;let o=s[t];if(o===void 0)o={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,s[t]=o;else{const a=o.knownActions;e._byClipCacheIndex=a.length,a.push(e)}e._cacheIndex=r.length,r.push(e),o.actionByRoot[n]=e}_removeInactiveAction(e){const t=this._actions,n=t[t.length-1],r=e._cacheIndex;n._cacheIndex=r,t[r]=n,t.pop(),e._cacheIndex=null;const s=e._clip.uuid,o=this._actionsByClip,a=o[s],l=a.knownActions,c=l[l.length-1],u=e._byClipCacheIndex;c._byClipCacheIndex=u,l[u]=c,l.pop(),e._byClipCacheIndex=null;const h=a.actionByRoot,d=(e._localRoot||this._root).uuid;delete h[d],l.length===0&&delete o[s],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){const t=e._propertyBindings;for(let n=0,r=t.length;n!==r;++n){const s=t[n];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(e){const t=this._actions,n=e._cacheIndex,r=this._nActiveActions++,s=t[r];e._cacheIndex=r,t[r]=e,s._cacheIndex=n,t[n]=s}_takeBackAction(e){const t=this._actions,n=e._cacheIndex,r=--this._nActiveActions,s=t[r];e._cacheIndex=r,t[r]=e,s._cacheIndex=n,t[n]=s}_addInactiveBinding(e,t,n){const r=this._bindingsByRootAndName,s=this._bindings;let o=r[t];o===void 0&&(o={},r[t]=o),o[n]=e,e._cacheIndex=s.length,s.push(e)}_removeInactiveBinding(e){const t=this._bindings,n=e.binding,r=n.rootNode.uuid,s=n.path,o=this._bindingsByRootAndName,a=o[r],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete a[s],Object.keys(a).length===0&&delete o[r]}_lendBinding(e){const t=this._bindings,n=e._cacheIndex,r=this._nActiveBindings++,s=t[r];e._cacheIndex=r,t[r]=e,s._cacheIndex=n,t[n]=s}_takeBackBinding(e){const t=this._bindings,n=e._cacheIndex,r=--this._nActiveBindings,s=t[r];e._cacheIndex=r,t[r]=e,s._cacheIndex=n,t[n]=s}_lendControlInterpolant(){const e=this._controlInterpolants,t=this._nActiveControlInterpolants++;let n=e[t];return n===void 0&&(n=new wg(new Float32Array(2),new Float32Array(2),1,Kx),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){const t=this._controlInterpolants,n=e.__cacheIndex,r=--this._nActiveControlInterpolants,s=t[r];e.__cacheIndex=r,t[r]=e,s.__cacheIndex=n,t[n]=s}clipAction(e,t,n){const r=t||this._root,s=r.uuid;let o=typeof e=="string"?to.findByName(r,e):e;const a=o!==null?o.uuid:e,l=this._actionsByClip[a];let c=null;if(n===void 0&&(o!==null?n=o.blendMode:n=hd),l!==void 0){const h=l.actionByRoot[s];if(h!==void 0&&h.blendMode===n)return h;c=l.knownActions[0],o===null&&(o=c._clip)}if(o===null)return null;const u=new Zx(this,o,t,n);return this._bindAction(u,c),this._addInactiveAction(u,a,s),u}existingAction(e,t){const n=t||this._root,r=n.uuid,s=typeof e=="string"?to.findByName(n,e):e,o=s?s.uuid:e,a=this._actionsByClip[o];return a!==void 0&&a.actionByRoot[r]||null}stopAllAction(){const e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;const t=this._actions,n=this._nActiveActions,r=this.time+=e,s=Math.sign(e),o=this._accuIndex^=1;for(let c=0;c!==n;++c)t[c]._update(r,e,s,o);const a=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)a[c].apply(o);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){const t=this._actions,n=e.uuid,r=this._actionsByClip,s=r[n];if(s!==void 0){const o=s.knownActions;for(let a=0,l=o.length;a!==l;++a){const c=o[a];this._deactivateAction(c);const u=c._cacheIndex,h=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,h._cacheIndex=u,t[u]=h,t.pop(),this._removeInactiveBindingsForAction(c)}delete r[n]}}uncacheRoot(e){const t=e.uuid,n=this._actionsByClip;for(const o in n){const a=n[o].actionByRoot,l=a[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}const r=this._bindingsByRootAndName,s=r[t];if(s!==void 0)for(const o in s){const a=s[o];a.restoreOriginalState(),this._removeInactiveBinding(a)}}uncacheAction(e,t){const n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}}class Xf{constructor(e,t,n,r,s,o=!1){this.isGLBufferAttribute=!0,this.name="",this.buffer=e,this.type=t,this.itemSize=n,this.elementSize=r,this.count=s,this.normalized=o,this.version=0}set needsUpdate(e){e===!0&&this.version++}setBuffer(e){return this.buffer=e,this}setType(e,t){return this.type=e,this.elementSize=t,this}setItemSize(e){return this.itemSize=e,this}setCount(e){return this.count=e,this}}const qf=new Ye;class Rg{constructor(e,t,n=0,r=1/0){this.ray=new va(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new pd,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return qf.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(qf),this}intersectObject(e,t=!0,n=[]){return Oh(e,this,n,t),n.sort($f),n}intersectObjects(e,t=!0,n=[]){for(let r=0,s=e.length;r<s;r++)Oh(e[r],this,n,t);return n.sort($f),n}}function $f(i,e){return i.distance-e.distance}function Oh(i,e,t,n){let r=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(r=!1),r===!0&&n===!0){const s=i.children;for(let o=0,a=s.length;o<a;o++)Oh(s[o],e,t,!0)}}class Qx extends ya{constructor(e=1){const t=[0,0,0,e,0,0,0,0,0,0,e,0,0,0,0,0,0,e],n=[1,0,0,1,.6,0,0,1,0,.6,1,0,0,0,1,0,.6,1],r=new gt;r.setAttribute("position",new ut(t,3)),r.setAttribute("color",new ut(n,3));const s=new Pr({vertexColors:!0,toneMapped:!1});super(r,s),this.type="AxesHelper"}setColors(e,t,n){const r=new Oe,s=this.geometry.attributes.color.array;return r.set(e),r.toArray(s,0),r.toArray(s,3),r.set(t),r.toArray(s,6),r.toArray(s,9),r.set(n),r.toArray(s,12),r.toArray(s,15),this.geometry.attributes.color.needsUpdate=!0,this}dispose(){this.geometry.dispose(),this.material.dispose()}}function jf(i,e,t,n){const r=ey(n);switch(t){case jm:return i*e;case ad:return i*e/r.components*r.byteLength;case ld:return i*e/r.components*r.byteLength;case Zm:return i*e*2/r.components*r.byteLength;case cd:return i*e*2/r.components*r.byteLength;case Ym:return i*e*3/r.components*r.byteLength;case Hn:return i*e*4/r.components*r.byteLength;case ud:return i*e*4/r.components*r.byteLength;case gl:case vl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case _l:case xl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case eh:case nh:return Math.max(i,16)*Math.max(e,8)/4;case Qu:case th:return Math.max(i,8)*Math.max(e,8)/2;case ih:case rh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case sh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case oh:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ah:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case lh:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ch:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case uh:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case hh:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case dh:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case fh:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ph:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case mh:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case gh:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case vh:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case _h:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case xh:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case yh:case Mh:case Sh:return Math.ceil(i/4)*Math.ceil(e/4)*16;case wh:case bh:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Th:case Eh:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ey(i){switch(i){case mi:case Wm:return{byteLength:1,components:1};case ta:case Xm:case lo:return{byteLength:2,components:1};case sd:case od:return{byteLength:2,components:4};case Ar:case rd:case fi:return{byteLength:4,components:1};case qm:case $m:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Kr}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Kr);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Cg(){let i=null,e=!1,t=null,n=null;function r(s,o){t(s,o),n=i.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(r),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){i=s}}}function ty(i){const e=new WeakMap;function t(a,l){const c=a.array,u=a.usage,h=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,u),a.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,l,c){const u=l.array,h=l.updateRanges;if(i.bindBuffer(c,a),h.length===0)i.bufferSubData(c,0,u);else{h.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<h.length;f++){const m=h[d],v=h[f];v.start<=m.start+m.count+1?m.count=Math.max(m.count,v.start+v.count-m.start):(++d,h[d]=v)}h.length=d+1;for(let f=0,m=h.length;f<m;f++){const v=h[f];i.bufferSubData(c,v.start*u.BYTES_PER_ELEMENT,u,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const u=e.get(a);(!u||u.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:r,remove:s,update:o}}var ny=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,iy=`#ifdef USE_ALPHAHASH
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
#endif`,ry=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,sy=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,oy=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ay=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ly=`#ifdef USE_AOMAP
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
#endif`,cy=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,uy=`#ifdef USE_BATCHING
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
#endif`,hy=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,dy=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,fy=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,py=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,my=`#ifdef USE_IRIDESCENCE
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
#endif`,gy=`#ifdef USE_BUMPMAP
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
#endif`,vy=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,_y=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,xy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,yy=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,My=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Sy=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,wy=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,by=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Ty=`#define PI 3.141592653589793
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
} // validated`,Ey=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Ay=`vec3 transformedNormal = objectNormal;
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
#endif`,Ry=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Cy=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Py=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Iy=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ly="gl_FragColor = linearToOutputTexel( gl_FragColor );",Dy=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ny=`#ifdef USE_ENVMAP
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
#endif`,Uy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Oy=`#ifdef USE_ENVMAP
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
#endif`,Fy=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,By=`#ifdef USE_ENVMAP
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
#endif`,ky=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,zy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Vy=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Hy=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Gy=`#ifdef USE_GRADIENTMAP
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
}`,Wy=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Xy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,qy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,$y=`uniform bool receiveShadow;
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
#endif`,jy=`#ifdef USE_ENVMAP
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
#endif`,Yy=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Zy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ky=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Jy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Qy=`PhysicalMaterial material;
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
#endif`,eM=`struct PhysicalMaterial {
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
}`,tM=`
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
#endif`,nM=`#if defined( RE_IndirectDiffuse )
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
#endif`,iM=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,rM=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,sM=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,oM=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,aM=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,lM=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,cM=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,uM=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,hM=`#if defined( USE_POINTS_UV )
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
#endif`,dM=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,fM=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,pM=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,mM=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,gM=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,vM=`#ifdef USE_MORPHTARGETS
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
#endif`,_M=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,xM=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,yM=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,MM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,SM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wM=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,bM=`#ifdef USE_NORMALMAP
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
#endif`,TM=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,EM=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,AM=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,RM=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,CM=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,PM=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,IM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,LM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,DM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,NM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,UM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,OM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,FM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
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
#endif`,BM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,kM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,zM=`float getShadowMask() {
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
}`,VM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,HM=`#ifdef USE_SKINNING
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
#endif`,GM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,WM=`#ifdef USE_SKINNING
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
#endif`,XM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,qM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,$M=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,jM=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,YM=`#ifdef USE_TRANSMISSION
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
#endif`,ZM=`#ifdef USE_TRANSMISSION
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
#endif`,KM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,JM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,QM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,eS=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const tS=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,nS=`uniform sampler2D t2D;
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
}`,iS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,rS=`#ifdef ENVMAP_TYPE_CUBE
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
}`,sS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,oS=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,aS=`#include <common>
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
}`,lS=`#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,cS=`#define DISTANCE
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
}`,uS=`#define DISTANCE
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
}`,hS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,dS=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fS=`uniform float scale;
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
}`,pS=`uniform vec3 diffuse;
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
}`,mS=`#include <common>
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
}`,gS=`uniform vec3 diffuse;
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
}`,vS=`#define LAMBERT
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
}`,_S=`#define LAMBERT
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
}`,xS=`#define MATCAP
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
}`,yS=`#define MATCAP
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
}`,MS=`#define NORMAL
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
}`,SS=`#define NORMAL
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
}`,wS=`#define PHONG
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
}`,bS=`#define PHONG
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
}`,TS=`#define STANDARD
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
}`,ES=`#define STANDARD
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
}`,AS=`#define TOON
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
}`,RS=`#define TOON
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
}`,CS=`uniform float size;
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
}`,PS=`uniform vec3 diffuse;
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
}`,IS=`#include <common>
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
}`,LS=`uniform vec3 color;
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
}`,DS=`uniform float rotation;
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
}`,NS=`uniform vec3 diffuse;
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
}`,pt={alphahash_fragment:ny,alphahash_pars_fragment:iy,alphamap_fragment:ry,alphamap_pars_fragment:sy,alphatest_fragment:oy,alphatest_pars_fragment:ay,aomap_fragment:ly,aomap_pars_fragment:cy,batching_pars_vertex:uy,batching_vertex:hy,begin_vertex:dy,beginnormal_vertex:fy,bsdfs:py,iridescence_fragment:my,bumpmap_pars_fragment:gy,clipping_planes_fragment:vy,clipping_planes_pars_fragment:_y,clipping_planes_pars_vertex:xy,clipping_planes_vertex:yy,color_fragment:My,color_pars_fragment:Sy,color_pars_vertex:wy,color_vertex:by,common:Ty,cube_uv_reflection_fragment:Ey,defaultnormal_vertex:Ay,displacementmap_pars_vertex:Ry,displacementmap_vertex:Cy,emissivemap_fragment:Py,emissivemap_pars_fragment:Iy,colorspace_fragment:Ly,colorspace_pars_fragment:Dy,envmap_fragment:Ny,envmap_common_pars_fragment:Uy,envmap_pars_fragment:Oy,envmap_pars_vertex:Fy,envmap_physical_pars_fragment:jy,envmap_vertex:By,fog_vertex:ky,fog_pars_vertex:zy,fog_fragment:Vy,fog_pars_fragment:Hy,gradientmap_pars_fragment:Gy,lightmap_pars_fragment:Wy,lights_lambert_fragment:Xy,lights_lambert_pars_fragment:qy,lights_pars_begin:$y,lights_toon_fragment:Yy,lights_toon_pars_fragment:Zy,lights_phong_fragment:Ky,lights_phong_pars_fragment:Jy,lights_physical_fragment:Qy,lights_physical_pars_fragment:eM,lights_fragment_begin:tM,lights_fragment_maps:nM,lights_fragment_end:iM,logdepthbuf_fragment:rM,logdepthbuf_pars_fragment:sM,logdepthbuf_pars_vertex:oM,logdepthbuf_vertex:aM,map_fragment:lM,map_pars_fragment:cM,map_particle_fragment:uM,map_particle_pars_fragment:hM,metalnessmap_fragment:dM,metalnessmap_pars_fragment:fM,morphinstance_vertex:pM,morphcolor_vertex:mM,morphnormal_vertex:gM,morphtarget_pars_vertex:vM,morphtarget_vertex:_M,normal_fragment_begin:xM,normal_fragment_maps:yM,normal_pars_fragment:MM,normal_pars_vertex:SM,normal_vertex:wM,normalmap_pars_fragment:bM,clearcoat_normal_fragment_begin:TM,clearcoat_normal_fragment_maps:EM,clearcoat_pars_fragment:AM,iridescence_pars_fragment:RM,opaque_fragment:CM,packing:PM,premultiplied_alpha_fragment:IM,project_vertex:LM,dithering_fragment:DM,dithering_pars_fragment:NM,roughnessmap_fragment:UM,roughnessmap_pars_fragment:OM,shadowmap_pars_fragment:FM,shadowmap_pars_vertex:BM,shadowmap_vertex:kM,shadowmask_pars_fragment:zM,skinbase_vertex:VM,skinning_pars_vertex:HM,skinning_vertex:GM,skinnormal_vertex:WM,specularmap_fragment:XM,specularmap_pars_fragment:qM,tonemapping_fragment:$M,tonemapping_pars_fragment:jM,transmission_fragment:YM,transmission_pars_fragment:ZM,uv_pars_fragment:KM,uv_pars_vertex:JM,uv_vertex:QM,worldpos_vertex:eS,background_vert:tS,background_frag:nS,backgroundCube_vert:iS,backgroundCube_frag:rS,cube_vert:sS,cube_frag:oS,depth_vert:aS,depth_frag:lS,distanceRGBA_vert:cS,distanceRGBA_frag:uS,equirect_vert:hS,equirect_frag:dS,linedashed_vert:fS,linedashed_frag:pS,meshbasic_vert:mS,meshbasic_frag:gS,meshlambert_vert:vS,meshlambert_frag:_S,meshmatcap_vert:xS,meshmatcap_frag:yS,meshnormal_vert:MS,meshnormal_frag:SS,meshphong_vert:wS,meshphong_frag:bS,meshphysical_vert:TS,meshphysical_frag:ES,meshtoon_vert:AS,meshtoon_frag:RS,points_vert:CS,points_frag:PS,shadow_vert:IS,shadow_frag:LS,sprite_vert:DS,sprite_frag:NS},Ue={common:{diffuse:{value:new Oe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new st}},envmap:{envMap:{value:null},envMapRotation:{value:new st},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new st}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new st}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new st},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new st},normalScale:{value:new me(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new st},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new st}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new st}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new st}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Oe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Oe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0},uvTransform:{value:new st}},sprite:{diffuse:{value:new Oe(16777215)},opacity:{value:1},center:{value:new me(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}}},wi={basic:{uniforms:An([Ue.common,Ue.specularmap,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.fog]),vertexShader:pt.meshbasic_vert,fragmentShader:pt.meshbasic_frag},lambert:{uniforms:An([Ue.common,Ue.specularmap,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.fog,Ue.lights,{emissive:{value:new Oe(0)}}]),vertexShader:pt.meshlambert_vert,fragmentShader:pt.meshlambert_frag},phong:{uniforms:An([Ue.common,Ue.specularmap,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.fog,Ue.lights,{emissive:{value:new Oe(0)},specular:{value:new Oe(1118481)},shininess:{value:30}}]),vertexShader:pt.meshphong_vert,fragmentShader:pt.meshphong_frag},standard:{uniforms:An([Ue.common,Ue.envmap,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.roughnessmap,Ue.metalnessmap,Ue.fog,Ue.lights,{emissive:{value:new Oe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:pt.meshphysical_vert,fragmentShader:pt.meshphysical_frag},toon:{uniforms:An([Ue.common,Ue.aomap,Ue.lightmap,Ue.emissivemap,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.gradientmap,Ue.fog,Ue.lights,{emissive:{value:new Oe(0)}}]),vertexShader:pt.meshtoon_vert,fragmentShader:pt.meshtoon_frag},matcap:{uniforms:An([Ue.common,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,Ue.fog,{matcap:{value:null}}]),vertexShader:pt.meshmatcap_vert,fragmentShader:pt.meshmatcap_frag},points:{uniforms:An([Ue.points,Ue.fog]),vertexShader:pt.points_vert,fragmentShader:pt.points_frag},dashed:{uniforms:An([Ue.common,Ue.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:pt.linedashed_vert,fragmentShader:pt.linedashed_frag},depth:{uniforms:An([Ue.common,Ue.displacementmap]),vertexShader:pt.depth_vert,fragmentShader:pt.depth_frag},normal:{uniforms:An([Ue.common,Ue.bumpmap,Ue.normalmap,Ue.displacementmap,{opacity:{value:1}}]),vertexShader:pt.meshnormal_vert,fragmentShader:pt.meshnormal_frag},sprite:{uniforms:An([Ue.sprite,Ue.fog]),vertexShader:pt.sprite_vert,fragmentShader:pt.sprite_frag},background:{uniforms:{uvTransform:{value:new st},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:pt.background_vert,fragmentShader:pt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new st}},vertexShader:pt.backgroundCube_vert,fragmentShader:pt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:pt.cube_vert,fragmentShader:pt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:pt.equirect_vert,fragmentShader:pt.equirect_frag},distanceRGBA:{uniforms:An([Ue.common,Ue.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:pt.distanceRGBA_vert,fragmentShader:pt.distanceRGBA_frag},shadow:{uniforms:An([Ue.lights,Ue.fog,{color:{value:new Oe(0)},opacity:{value:1}}]),vertexShader:pt.shadow_vert,fragmentShader:pt.shadow_frag}};wi.physical={uniforms:An([wi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new st},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new st},clearcoatNormalScale:{value:new me(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new st},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new st},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new st},sheen:{value:0},sheenColor:{value:new Oe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new st},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new st},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new st},transmissionSamplerSize:{value:new me},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new st},attenuationDistance:{value:0},attenuationColor:{value:new Oe(0)},specularColor:{value:new Oe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new st},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new st},anisotropyVector:{value:new me},anisotropyMap:{value:null},anisotropyMapTransform:{value:new st}}]),vertexShader:pt.meshphysical_vert,fragmentShader:pt.meshphysical_frag};const tl={r:0,b:0,g:0},Or=new vn,US=new Ye;function OS(i,e,t,n,r,s,o){const a=new Oe(0);let l=s===!0?0:1,c,u,h=null,d=0,f=null;function m(y){let _=y.isScene===!0?y.background:null;return _&&_.isTexture&&(_=(y.backgroundBlurriness>0?t:e).get(_)),_}function v(y){let _=!1;const A=m(y);A===null?p(a,l):A&&A.isColor&&(p(A,1),_=!0);const E=i.xr.getEnvironmentBlendMode();E==="additive"?n.buffers.color.setClear(0,0,0,1,o):E==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(y,_){const A=m(_);A&&(A.isCubeTexture||A.mapping===oc)?(u===void 0&&(u=new De(new ri(1,1,1),new si({name:"BackgroundCubeMaterial",uniforms:Ys(wi.backgroundCube.uniforms),vertexShader:wi.backgroundCube.vertexShader,fragmentShader:wi.backgroundCube.fragmentShader,side:yn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(E,w,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(u)),Or.copy(_.backgroundRotation),Or.x*=-1,Or.y*=-1,Or.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(Or.y*=-1,Or.z*=-1),u.material.uniforms.envMap.value=A,u.material.uniforms.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(US.makeRotationFromEuler(Or)),u.material.toneMapped=wt.getTransfer(A.colorSpace)!==Vt,(h!==A||d!==A.version||f!==i.toneMapping)&&(u.material.needsUpdate=!0,h=A,d=A.version,f=i.toneMapping),u.layers.enableAll(),y.unshift(u,u.geometry,u.material,0,0,null)):A&&A.isTexture&&(c===void 0&&(c=new De(new ni(2,2),new si({name:"BackgroundMaterial",uniforms:Ys(wi.background.uniforms),vertexShader:wi.background.vertexShader,fragmentShader:wi.background.fragmentShader,side:pi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=A,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=wt.getTransfer(A.colorSpace)!==Vt,A.matrixAutoUpdate===!0&&A.updateMatrix(),c.material.uniforms.uvTransform.value.copy(A.matrix),(h!==A||d!==A.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=A,d=A.version,f=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function p(y,_){y.getRGB(tl,sg(i)),n.buffers.color.setClear(tl.r,tl.g,tl.b,_,o)}function M(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,_=1){a.set(y),l=_,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,p(a,l)},render:v,addToRenderList:g,dispose:M}}function FS(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},r=d(null);let s=r,o=!1;function a(S,R,N,F,V){let H=!1;const L=h(F,N,R);s!==L&&(s=L,c(s.object)),H=f(S,F,N,V),H&&m(S,F,N,V),V!==null&&e.update(V,i.ELEMENT_ARRAY_BUFFER),(H||o)&&(o=!1,_(S,R,N,F),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(V).buffer))}function l(){return i.createVertexArray()}function c(S){return i.bindVertexArray(S)}function u(S){return i.deleteVertexArray(S)}function h(S,R,N){const F=N.wireframe===!0;let V=n[S.id];V===void 0&&(V={},n[S.id]=V);let H=V[R.id];H===void 0&&(H={},V[R.id]=H);let L=H[F];return L===void 0&&(L=d(l()),H[F]=L),L}function d(S){const R=[],N=[],F=[];for(let V=0;V<t;V++)R[V]=0,N[V]=0,F[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:N,attributeDivisors:F,object:S,attributes:{},index:null}}function f(S,R,N,F){const V=s.attributes,H=R.attributes;let L=0;const k=N.getAttributes();for(const D in k)if(k[D].location>=0){const q=V[D];let ne=H[D];if(ne===void 0&&(D==="instanceMatrix"&&S.instanceMatrix&&(ne=S.instanceMatrix),D==="instanceColor"&&S.instanceColor&&(ne=S.instanceColor)),q===void 0||q.attribute!==ne||ne&&q.data!==ne.data)return!0;L++}return s.attributesNum!==L||s.index!==F}function m(S,R,N,F){const V={},H=R.attributes;let L=0;const k=N.getAttributes();for(const D in k)if(k[D].location>=0){let q=H[D];q===void 0&&(D==="instanceMatrix"&&S.instanceMatrix&&(q=S.instanceMatrix),D==="instanceColor"&&S.instanceColor&&(q=S.instanceColor));const ne={};ne.attribute=q,q&&q.data&&(ne.data=q.data),V[D]=ne,L++}s.attributes=V,s.attributesNum=L,s.index=F}function v(){const S=s.newAttributes;for(let R=0,N=S.length;R<N;R++)S[R]=0}function g(S){p(S,0)}function p(S,R){const N=s.newAttributes,F=s.enabledAttributes,V=s.attributeDivisors;N[S]=1,F[S]===0&&(i.enableVertexAttribArray(S),F[S]=1),V[S]!==R&&(i.vertexAttribDivisor(S,R),V[S]=R)}function M(){const S=s.newAttributes,R=s.enabledAttributes;for(let N=0,F=R.length;N<F;N++)R[N]!==S[N]&&(i.disableVertexAttribArray(N),R[N]=0)}function y(S,R,N,F,V,H,L){L===!0?i.vertexAttribIPointer(S,R,N,V,H):i.vertexAttribPointer(S,R,N,F,V,H)}function _(S,R,N,F){v();const V=F.attributes,H=N.getAttributes(),L=R.defaultAttributeValues;for(const k in H){const D=H[k];if(D.location>=0){let G=V[k];if(G===void 0&&(k==="instanceMatrix"&&S.instanceMatrix&&(G=S.instanceMatrix),k==="instanceColor"&&S.instanceColor&&(G=S.instanceColor)),G!==void 0){const q=G.normalized,ne=G.itemSize,ce=e.get(G);if(ce===void 0)continue;const Me=ce.buffer,le=ce.type,ue=ce.bytesPerElement,Y=le===i.INT||le===i.UNSIGNED_INT||G.gpuType===rd;if(G.isInterleavedBufferAttribute){const ee=G.data,oe=ee.stride,fe=G.offset;if(ee.isInstancedInterleavedBuffer){for(let ge=0;ge<D.locationSize;ge++)p(D.location+ge,ee.meshPerAttribute);S.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let ge=0;ge<D.locationSize;ge++)g(D.location+ge);i.bindBuffer(i.ARRAY_BUFFER,Me);for(let ge=0;ge<D.locationSize;ge++)y(D.location+ge,ne/D.locationSize,le,q,oe*ue,(fe+ne/D.locationSize*ge)*ue,Y)}else{if(G.isInstancedBufferAttribute){for(let ee=0;ee<D.locationSize;ee++)p(D.location+ee,G.meshPerAttribute);S.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let ee=0;ee<D.locationSize;ee++)g(D.location+ee);i.bindBuffer(i.ARRAY_BUFFER,Me);for(let ee=0;ee<D.locationSize;ee++)y(D.location+ee,ne/D.locationSize,le,q,ne*ue,ne/D.locationSize*ee*ue,Y)}}else if(L!==void 0){const q=L[k];if(q!==void 0)switch(q.length){case 2:i.vertexAttrib2fv(D.location,q);break;case 3:i.vertexAttrib3fv(D.location,q);break;case 4:i.vertexAttrib4fv(D.location,q);break;default:i.vertexAttrib1fv(D.location,q)}}}}M()}function A(){P();for(const S in n){const R=n[S];for(const N in R){const F=R[N];for(const V in F)u(F[V].object),delete F[V];delete R[N]}delete n[S]}}function E(S){if(n[S.id]===void 0)return;const R=n[S.id];for(const N in R){const F=R[N];for(const V in F)u(F[V].object),delete F[V];delete R[N]}delete n[S.id]}function w(S){for(const R in n){const N=n[R];if(N[S.id]===void 0)continue;const F=N[S.id];for(const V in F)u(F[V].object),delete F[V];delete N[S.id]}}function P(){x(),o=!0,s!==r&&(s=r,c(s.object))}function x(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:P,resetDefaultState:x,dispose:A,releaseStatesOfGeometry:E,releaseStatesOfProgram:w,initAttributes:v,enableAttribute:g,disableUnusedAttributes:M}}function BS(i,e,t){let n;function r(c){n=c}function s(c,u){i.drawArrays(n,c,u),t.update(u,n,1)}function o(c,u,h){h!==0&&(i.drawArraysInstanced(n,c,u,h),t.update(u,n,h))}function a(c,u,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,u,0,h);let f=0;for(let m=0;m<h;m++)f+=u[m];t.update(f,n,1)}function l(c,u,h,d){if(h===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let m=0;m<c.length;m++)o(c[m],u[m],d[m]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,u,0,d,0,h);let m=0;for(let v=0;v<h;v++)m+=u[v]*d[v];t.update(m,n,1)}}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function kS(i,e,t,n){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){const w=e.get("EXT_texture_filter_anisotropic");r=i.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(w){return!(w!==Hn&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(w){const P=w===lo&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(w!==mi&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==fi&&!P)}function l(w){if(w==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const h=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=m>0,E=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:M,maxVaryings:y,maxFragmentUniforms:_,vertexTextures:A,maxSamples:E}}function zS(i){const e=this;let t=null,n=0,r=!1,s=!1;const o=new Hr,a=new st,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const f=h.length!==0||d||n!==0||r;return r=d,n=h.length,f},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,f){const m=h.clippingPlanes,v=h.clipIntersection,g=h.clipShadows,p=i.get(h);if(!r||m===null||m.length===0||s&&!g)s?u(null):c();else{const M=s?0:n,y=M*4;let _=p.clippingState||null;l.value=_,_=u(m,d,y,f);for(let A=0;A!==y;++A)_[A]=t[A];p.clippingState=_,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,d,f,m){const v=h!==null?h.length:0;let g=null;if(v!==0){if(g=l.value,m!==!0||g===null){const p=f+v*4,M=d.matrixWorldInverse;a.getNormalMatrix(M),(g===null||g.length<p)&&(g=new Float32Array(p));for(let y=0,_=f;y!==v;++y,_+=4)o.copy(h[y]).applyMatrix4(M,a),o.normal.toArray(g,_),g[_+3]=o.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,g}}function VS(i){let e=new WeakMap;function t(o,a){return a===Ku?o.mapping=Ws:a===Ju&&(o.mapping=Xs),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===Ku||a===Ju)if(e.has(o)){const l=e.get(o).texture;return t(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new R_(l.height);return c.fromEquirectangularTexture(i,o),e.set(o,c),o.addEventListener("dispose",r),t(c.texture,o.mapping)}else return null}}return o}function r(o){const a=o.target;a.removeEventListener("dispose",r);const l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function s(){e=new WeakMap}return{get:n,dispose:s}}const Us=4,Yf=[.125,.215,.35,.446,.526,.582],qr=20,tu=new dc,Zf=new Oe;let nu=null,iu=0,ru=0,su=!1;const Gr=(1+Math.sqrt(5))/2,Ss=1/Gr,Kf=[new C(-Gr,Ss,0),new C(Gr,Ss,0),new C(-Ss,0,Gr),new C(Ss,0,Gr),new C(0,Gr,-Ss),new C(0,Gr,Ss),new C(-1,1,-1),new C(1,1,-1),new C(-1,1,1),new C(1,1,1)],HS=new C;class Jf{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100,s={}){const{size:o=256,position:a=HS}=s;nu=this._renderer.getRenderTarget(),iu=this._renderer.getActiveCubeFace(),ru=this._renderer.getActiveMipmapLevel(),su=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,r,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=tp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ep(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(nu,iu,ru),this._renderer.xr.enabled=su,e.scissorTest=!1,nl(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ws||e.mapping===Xs?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),nu=this._renderer.getRenderTarget(),iu=this._renderer.getActiveCubeFace(),ru=this._renderer.getActiveMipmapLevel(),su=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Pn,minFilter:Pn,generateMipmaps:!1,type:lo,format:Hn,colorSpace:In,depthBuffer:!1},r=Qf(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Qf(e,t,n);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=GS(s)),this._blurMaterial=WS(s,e,t)}return r}_compileMaterial(e){const t=new De(this._lodPlanes[0],e);this._renderer.compile(t,tu)}_sceneToCubeUV(e,t,n,r,s){const l=new Cn(90,1,t,n),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(Zf),h.toneMapping=Ki,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(r),h.clearDepth(),h.setRenderTarget(null));const v=new Wt({name:"PMREM.Background",side:yn,depthWrite:!1,depthTest:!1}),g=new De(new ri,v);let p=!1;const M=e.background;M?M.isColor&&(v.color.copy(M),e.background=null,p=!0):(v.color.copy(Zf),p=!0);for(let y=0;y<6;y++){const _=y%3;_===0?(l.up.set(0,c[y],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x+u[y],s.y,s.z)):_===1?(l.up.set(0,0,c[y]),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y+u[y],s.z)):(l.up.set(0,c[y],0),l.position.set(s.x,s.y,s.z),l.lookAt(s.x,s.y,s.z+u[y]));const A=this._cubeSize;nl(r,_*A,y>2?A:0,A,A),h.setRenderTarget(r),p&&h.render(g,l),h.render(e,l)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=d,e.background=M}_textureToCubeUV(e,t){const n=this._renderer,r=e.mapping===Ws||e.mapping===Xs;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=tp()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ep());const s=r?this._cubemapMaterial:this._equirectMaterial,o=new De(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=e;const l=this._cubeSize;nl(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,tu)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const r=this._lodPlanes.length;for(let s=1;s<r;s++){const o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Kf[(r-s-1)%Kf.length];this._blur(e,s-1,s,o,a)}t.autoClear=n}_blur(e,t,n,r,s){const o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,r,"latitudinal",s),this._halfBlur(o,e,n,n,r,"longitudinal",s)}_halfBlur(e,t,n,r,s,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,h=new De(this._lodPlanes[r],c),d=c.uniforms,f=this._sizeLods[n]-1,m=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*qr-1),v=s/m,g=isFinite(s)?1+Math.floor(u*v):qr;g>qr&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${qr}`);const p=[];let M=0;for(let w=0;w<qr;++w){const P=w/v,x=Math.exp(-P*P/2);p.push(x),w===0?M+=x:w<g&&(M+=2*x)}for(let w=0;w<p.length;w++)p[w]=p[w]/M;d.envMap.value=e.texture,d.samples.value=g,d.weights.value=p,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:y}=this;d.dTheta.value=m,d.mipInt.value=y-n;const _=this._sizeLods[r],A=3*_*(r>y-Us?r-y+Us:0),E=4*(this._cubeSize-_);nl(t,A,E,3*_,2*_),l.setRenderTarget(t),l.render(h,tu)}}function GS(i){const e=[],t=[],n=[];let r=i;const s=i-Us+1+Yf.length;for(let o=0;o<s;o++){const a=Math.pow(2,r);t.push(a);let l=1/a;o>i-Us?l=Yf[o-i+Us-1]:o===0&&(l=0),n.push(l);const c=1/(a-2),u=-c,h=1+c,d=[u,u,h,u,h,h,u,u,h,h,u,h],f=6,m=6,v=3,g=2,p=1,M=new Float32Array(v*m*f),y=new Float32Array(g*m*f),_=new Float32Array(p*m*f);for(let E=0;E<f;E++){const w=E%3*2/3-1,P=E>2?0:-1,x=[w,P,0,w+2/3,P,0,w+2/3,P+1,0,w,P,0,w+2/3,P+1,0,w,P+1,0];M.set(x,v*m*E),y.set(d,g*m*E);const S=[E,E,E,E,E,E];_.set(S,p*m*E)}const A=new gt;A.setAttribute("position",new Ct(M,v)),A.setAttribute("uv",new Ct(y,g)),A.setAttribute("faceIndex",new Ct(_,p)),e.push(A),r>Us&&r--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Qf(i,e,t){const n=new Ri(i,e,t);return n.texture.mapping=oc,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function nl(i,e,t,n,r){i.viewport.set(e,t,n,r),i.scissor.set(e,t,n,r)}function WS(i,e,t){const n=new Float32Array(qr),r=new C(0,1,0);return new si({name:"SphericalGaussianBlur",defines:{n:qr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Ad(),fragmentShader:`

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
		`,blending:br,depthTest:!1,depthWrite:!1})}function ep(){return new si({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ad(),fragmentShader:`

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
		`,blending:br,depthTest:!1,depthWrite:!1})}function tp(){return new si({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ad(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:br,depthTest:!1,depthWrite:!1})}function Ad(){return`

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
	`}function XS(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===Ku||l===Ju,u=l===Ws||l===Xs;if(c||u){let h=e.get(a);const d=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return t===null&&(t=new Jf(i)),h=c?t.fromEquirectangular(a,h):t.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,e.set(a,h),h.texture;if(h!==void 0)return h.texture;{const f=a.image;return c&&f&&f.height>0||u&&f&&r(f)?(t===null&&(t=new Jf(i)),h=c?t.fromEquirectangular(a):t.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,e.set(a,h),a.addEventListener("dispose",s),h.texture):null}}}return a}function r(a){let l=0;const c=6;for(let u=0;u<c;u++)a[u]!==void 0&&l++;return l===c}function s(a){const l=a.target;l.removeEventListener("dispose",s);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function qS(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let r;switch(n){case"WEBGL_depth_texture":r=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=i.getExtension(n)}return e[n]=r,r}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const r=t(n);return r===null&&aa("THREE.WebGLRenderer: "+n+" extension not supported."),r}}}function $S(i,e,t,n){const r={},s=new WeakMap;function o(h){const d=h.target;d.index!==null&&e.remove(d.index);for(const m in d.attributes)e.remove(d.attributes[m]);d.removeEventListener("dispose",o),delete r[d.id];const f=s.get(d);f&&(e.remove(f),s.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function a(h,d){return r[d.id]===!0||(d.addEventListener("dispose",o),r[d.id]=!0,t.memory.geometries++),d}function l(h){const d=h.attributes;for(const f in d)e.update(d[f],i.ARRAY_BUFFER)}function c(h){const d=[],f=h.index,m=h.attributes.position;let v=0;if(f!==null){const M=f.array;v=f.version;for(let y=0,_=M.length;y<_;y+=3){const A=M[y+0],E=M[y+1],w=M[y+2];d.push(A,E,E,w,w,A)}}else if(m!==void 0){const M=m.array;v=m.version;for(let y=0,_=M.length/3-1;y<_;y+=3){const A=y+0,E=y+1,w=y+2;d.push(A,E,E,w,w,A)}}else return;const g=new(eg(d)?rg:ig)(d,1);g.version=v;const p=s.get(h);p&&e.remove(p),s.set(h,g)}function u(h){const d=s.get(h);if(d){const f=h.index;f!==null&&d.version<f.version&&c(h)}else c(h);return s.get(h)}return{get:a,update:l,getWireframeAttribute:u}}function jS(i,e,t){let n;function r(d){n=d}let s,o;function a(d){s=d.type,o=d.bytesPerElement}function l(d,f){i.drawElements(n,f,s,d*o),t.update(f,n,1)}function c(d,f,m){m!==0&&(i.drawElementsInstanced(n,f,s,d*o,m),t.update(f,n,m))}function u(d,f,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,s,d,0,m);let g=0;for(let p=0;p<m;p++)g+=f[p];t.update(g,n,1)}function h(d,f,m,v){if(m===0)return;const g=e.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<d.length;p++)c(d[p]/o,f[p],v[p]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,s,d,0,v,0,m);let p=0;for(let M=0;M<m;M++)p+=f[M]*v[M];t.update(p,n,1)}}this.setMode=r,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function YS(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(s/3);break;case i.LINES:t.lines+=a*(s/2);break;case i.LINE_STRIP:t.lines+=a*(s-1);break;case i.LINE_LOOP:t.lines+=a*s;break;case i.POINTS:t.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:n}}function ZS(i,e,t){const n=new WeakMap,r=new Nt;function s(o,a,l){const c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0;let d=n.get(a);if(d===void 0||d.count!==h){let x=function(){w.dispose(),n.delete(a),a.removeEventListener("dispose",x)};d!==void 0&&d.texture.dispose();const f=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],M=a.morphAttributes.color||[];let y=0;f===!0&&(y=1),m===!0&&(y=2),v===!0&&(y=3);let _=a.attributes.position.count*y,A=1;_>e.maxTextureSize&&(A=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);const E=new Float32Array(_*A*4*h),w=new tg(E,_,A,h);w.type=fi,w.needsUpdate=!0;const P=y*4;for(let S=0;S<h;S++){const R=g[S],N=p[S],F=M[S],V=_*A*4*S;for(let H=0;H<R.count;H++){const L=H*P;f===!0&&(r.fromBufferAttribute(R,H),E[V+L+0]=r.x,E[V+L+1]=r.y,E[V+L+2]=r.z,E[V+L+3]=0),m===!0&&(r.fromBufferAttribute(N,H),E[V+L+4]=r.x,E[V+L+5]=r.y,E[V+L+6]=r.z,E[V+L+7]=0),v===!0&&(r.fromBufferAttribute(F,H),E[V+L+8]=r.x,E[V+L+9]=r.y,E[V+L+10]=r.z,E[V+L+11]=F.itemSize===4?r.w:1)}}d={count:h,texture:w,size:new me(_,A)},n.set(a,d),a.addEventListener("dispose",x)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];const m=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",m),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:s}}function KS(i,e,t,n){let r=new WeakMap;function s(l){const c=n.render.frame,u=l.geometry,h=e.get(l,u);if(r.get(h)!==c&&(e.update(h),r.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),r.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;r.get(d)!==c&&(d.update(),r.set(d,c))}return h}function o(){r=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:s,dispose:o}}const Pg=new dn,np=new _d(1,1),Ig=new tg,Lg=new d_,Dg=new ag,ip=[],rp=[],sp=new Float32Array(16),op=new Float32Array(9),ap=new Float32Array(4);function po(i,e,t){const n=i[0];if(n<=0||n>0)return i;const r=e*t;let s=ip[r];if(s===void 0&&(s=new Float32Array(r),ip[r]=s),e!==0){n.toArray(s,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(s,a)}return s}function fn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function pn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function fc(i,e){let t=rp[e];t===void 0&&(t=new Int32Array(e),rp[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function JS(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function QS(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;i.uniform2fv(this.addr,e),pn(t,e)}}function e1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(fn(t,e))return;i.uniform3fv(this.addr,e),pn(t,e)}}function t1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;i.uniform4fv(this.addr,e),pn(t,e)}}function n1(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(fn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),pn(t,e)}else{if(fn(t,n))return;ap.set(n),i.uniformMatrix2fv(this.addr,!1,ap),pn(t,n)}}function i1(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(fn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),pn(t,e)}else{if(fn(t,n))return;op.set(n),i.uniformMatrix3fv(this.addr,!1,op),pn(t,n)}}function r1(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(fn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),pn(t,e)}else{if(fn(t,n))return;sp.set(n),i.uniformMatrix4fv(this.addr,!1,sp),pn(t,n)}}function s1(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function o1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;i.uniform2iv(this.addr,e),pn(t,e)}}function a1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(fn(t,e))return;i.uniform3iv(this.addr,e),pn(t,e)}}function l1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;i.uniform4iv(this.addr,e),pn(t,e)}}function c1(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function u1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;i.uniform2uiv(this.addr,e),pn(t,e)}}function h1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(fn(t,e))return;i.uniform3uiv(this.addr,e),pn(t,e)}}function d1(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;i.uniform4uiv(this.addr,e),pn(t,e)}}function f1(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_2D_SHADOW?(np.compareFunction=Qm,s=np):s=Pg,t.setTexture2D(e||s,r)}function p1(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture3D(e||Lg,r)}function m1(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTextureCube(e||Dg,r)}function g1(i,e,t){const n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture2DArray(e||Ig,r)}function v1(i){switch(i){case 5126:return JS;case 35664:return QS;case 35665:return e1;case 35666:return t1;case 35674:return n1;case 35675:return i1;case 35676:return r1;case 5124:case 35670:return s1;case 35667:case 35671:return o1;case 35668:case 35672:return a1;case 35669:case 35673:return l1;case 5125:return c1;case 36294:return u1;case 36295:return h1;case 36296:return d1;case 35678:case 36198:case 36298:case 36306:case 35682:return f1;case 35679:case 36299:case 36307:return p1;case 35680:case 36300:case 36308:case 36293:return m1;case 36289:case 36303:case 36311:case 36292:return g1}}function _1(i,e){i.uniform1fv(this.addr,e)}function x1(i,e){const t=po(e,this.size,2);i.uniform2fv(this.addr,t)}function y1(i,e){const t=po(e,this.size,3);i.uniform3fv(this.addr,t)}function M1(i,e){const t=po(e,this.size,4);i.uniform4fv(this.addr,t)}function S1(i,e){const t=po(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function w1(i,e){const t=po(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function b1(i,e){const t=po(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function T1(i,e){i.uniform1iv(this.addr,e)}function E1(i,e){i.uniform2iv(this.addr,e)}function A1(i,e){i.uniform3iv(this.addr,e)}function R1(i,e){i.uniform4iv(this.addr,e)}function C1(i,e){i.uniform1uiv(this.addr,e)}function P1(i,e){i.uniform2uiv(this.addr,e)}function I1(i,e){i.uniform3uiv(this.addr,e)}function L1(i,e){i.uniform4uiv(this.addr,e)}function D1(i,e,t){const n=this.cache,r=e.length,s=fc(t,r);fn(n,s)||(i.uniform1iv(this.addr,s),pn(n,s));for(let o=0;o!==r;++o)t.setTexture2D(e[o]||Pg,s[o])}function N1(i,e,t){const n=this.cache,r=e.length,s=fc(t,r);fn(n,s)||(i.uniform1iv(this.addr,s),pn(n,s));for(let o=0;o!==r;++o)t.setTexture3D(e[o]||Lg,s[o])}function U1(i,e,t){const n=this.cache,r=e.length,s=fc(t,r);fn(n,s)||(i.uniform1iv(this.addr,s),pn(n,s));for(let o=0;o!==r;++o)t.setTextureCube(e[o]||Dg,s[o])}function O1(i,e,t){const n=this.cache,r=e.length,s=fc(t,r);fn(n,s)||(i.uniform1iv(this.addr,s),pn(n,s));for(let o=0;o!==r;++o)t.setTexture2DArray(e[o]||Ig,s[o])}function F1(i){switch(i){case 5126:return _1;case 35664:return x1;case 35665:return y1;case 35666:return M1;case 35674:return S1;case 35675:return w1;case 35676:return b1;case 5124:case 35670:return T1;case 35667:case 35671:return E1;case 35668:case 35672:return A1;case 35669:case 35673:return R1;case 5125:return C1;case 36294:return P1;case 36295:return I1;case 36296:return L1;case 35678:case 36198:case 36298:case 36306:case 35682:return D1;case 35679:case 36299:case 36307:return N1;case 35680:case 36300:case 36308:case 36293:return U1;case 36289:case 36303:case 36311:case 36292:return O1}}class B1{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=v1(t.type)}}class k1{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=F1(t.type)}}class z1{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const r=this.seq;for(let s=0,o=r.length;s!==o;++s){const a=r[s];a.setValue(e,t[a.id],n)}}}const ou=/(\w+)(\])?(\[|\.)?/g;function lp(i,e){i.seq.push(e),i.map[e.id]=e}function V1(i,e,t){const n=i.name,r=n.length;for(ou.lastIndex=0;;){const s=ou.exec(n),o=ou.lastIndex;let a=s[1];const l=s[2]==="]",c=s[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===r){lp(t,c===void 0?new B1(a,i,e):new k1(a,i,e));break}else{let h=t.map[a];h===void 0&&(h=new z1(a),lp(t,h)),t=h}}}class yl{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){const s=e.getActiveUniform(t,r),o=e.getUniformLocation(t,s.name);V1(s,o,this)}}setValue(e,t,n,r){const s=this.map[t];s!==void 0&&s.setValue(e,n,r)}setOptional(e,t,n){const r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let s=0,o=t.length;s!==o;++s){const a=t[s],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,r)}}static seqWithValue(e,t){const n=[];for(let r=0,s=e.length;r!==s;++r){const o=e[r];o.id in t&&n.push(o)}return n}}function cp(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const H1=37297;let G1=0;function W1(i,e){const t=i.split(`
`),n=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let o=r;o<s;o++){const a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}const up=new st;function X1(i){wt._getMatrix(up,wt.workingColorSpace,i);const e=`mat3( ${up.elements.map(t=>t.toFixed(4))} )`;switch(wt.getTransfer(i)){case Ol:return[e,"LinearTransferOETF"];case Vt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function hp(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=(i.getShaderInfoLog(e)||"").trim();if(n&&s==="")return"";const o=/ERROR: 0:(\d+)/.exec(s);if(o){const a=parseInt(o[1]);return t.toUpperCase()+`

`+s+`

`+W1(i.getShaderSource(e),a)}else return s}function q1(i,e){const t=X1(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function $1(i,e){let t;switch(e){case Mv:t="Linear";break;case Sv:t="Reinhard";break;case wv:t="Cineon";break;case bv:t="ACESFilmic";break;case Ev:t="AgX";break;case Av:t="Neutral";break;case Tv:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const il=new C;function j1(){wt.getLuminanceCoefficients(il);const i=il.x.toFixed(4),e=il.y.toFixed(4),t=il.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Y1(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ho).join(`
`)}function Z1(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function K1(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){const s=i.getActiveAttrib(e,r),o=s.name;let a=1;s.type===i.FLOAT_MAT2&&(a=2),s.type===i.FLOAT_MAT3&&(a=3),s.type===i.FLOAT_MAT4&&(a=4),t[o]={type:s.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Ho(i){return i!==""}function dp(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function fp(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const J1=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fh(i){return i.replace(J1,ew)}const Q1=new Map;function ew(i,e){let t=pt[e];if(t===void 0){const n=Q1.get(e);if(n!==void 0)t=pt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Fh(t)}const tw=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function pp(i){return i.replace(tw,nw)}function nw(i,e,t,n){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function mp(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function iw(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===id?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===ev?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Wi&&(e="SHADOWMAP_TYPE_VSM"),e}function rw(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ws:case Xs:e="ENVMAP_TYPE_CUBE";break;case oc:e="ENVMAP_TYPE_CUBE_UV";break}return e}function sw(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Xs:e="ENVMAP_MODE_REFRACTION";break}return e}function ow(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Vm:e="ENVMAP_BLENDING_MULTIPLY";break;case xv:e="ENVMAP_BLENDING_MIX";break;case yv:e="ENVMAP_BLENDING_ADD";break}return e}function aw(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function lw(i,e,t,n){const r=i.getContext(),s=t.defines;let o=t.vertexShader,a=t.fragmentShader;const l=iw(t),c=rw(t),u=sw(t),h=ow(t),d=aw(t),f=Y1(t),m=Z1(s),v=r.createProgram();let g,p,M=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Ho).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Ho).join(`
`),p.length>0&&(p+=`
`)):(g=[mp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ho).join(`
`),p=[mp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ki?"#define TONE_MAPPING":"",t.toneMapping!==Ki?pt.tonemapping_pars_fragment:"",t.toneMapping!==Ki?$1("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",pt.colorspace_pars_fragment,q1("linearToOutputTexel",t.outputColorSpace),j1(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ho).join(`
`)),o=Fh(o),o=dp(o,t),o=fp(o,t),a=Fh(a),a=dp(a,t),a=fp(a,t),o=pp(o),a=pp(a),t.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",t.glslVersion===ef?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ef?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const y=M+g+o,_=M+p+a,A=cp(r,r.VERTEX_SHADER,y),E=cp(r,r.FRAGMENT_SHADER,_);r.attachShader(v,A),r.attachShader(v,E),t.index0AttributeName!==void 0?r.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(v,0,"position"),r.linkProgram(v);function w(R){if(i.debug.checkShaderErrors){const N=r.getProgramInfoLog(v)||"",F=r.getShaderInfoLog(A)||"",V=r.getShaderInfoLog(E)||"",H=N.trim(),L=F.trim(),k=V.trim();let D=!0,G=!0;if(r.getProgramParameter(v,r.LINK_STATUS)===!1)if(D=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,v,A,E);else{const q=hp(r,A,"vertex"),ne=hp(r,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(v,r.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+H+`
`+q+`
`+ne)}else H!==""?console.warn("THREE.WebGLProgram: Program Info Log:",H):(L===""||k==="")&&(G=!1);G&&(R.diagnostics={runnable:D,programLog:H,vertexShader:{log:L,prefix:g},fragmentShader:{log:k,prefix:p}})}r.deleteShader(A),r.deleteShader(E),P=new yl(r,v),x=K1(r,v)}let P;this.getUniforms=function(){return P===void 0&&w(this),P};let x;this.getAttributes=function(){return x===void 0&&w(this),x};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=r.getProgramParameter(v,H1)),S},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=G1++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=A,this.fragmentShader=E,this}let cw=0;class uw{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),s=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(r)===!1&&(o.add(r),r.usedTimes++),o.has(s)===!1&&(o.add(s),s.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new hw(e),t.set(e,n)),n}}class hw{constructor(e){this.id=cw++,this.code=e,this.usedTimes=0}}function dw(i,e,t,n,r,s,o){const a=new pd,l=new uw,c=new Set,u=[],h=r.logarithmicDepthBuffer,d=r.vertexTextures;let f=r.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(x){return c.add(x),x===0?"uv":`uv${x}`}function g(x,S,R,N,F){const V=N.fog,H=F.geometry,L=x.isMeshStandardMaterial?N.environment:null,k=(x.isMeshStandardMaterial?t:e).get(x.envMap||L),D=k&&k.mapping===oc?k.image.height:null,G=m[x.type];x.precision!==null&&(f=r.getMaxPrecision(x.precision),f!==x.precision&&console.warn("THREE.WebGLProgram.getParameters:",x.precision,"not supported, using",f,"instead."));const q=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,ne=q!==void 0?q.length:0;let ce=0;H.morphAttributes.position!==void 0&&(ce=1),H.morphAttributes.normal!==void 0&&(ce=2),H.morphAttributes.color!==void 0&&(ce=3);let Me,le,ue,Y;if(G){const $=wi[G];Me=$.vertexShader,le=$.fragmentShader}else Me=x.vertexShader,le=x.fragmentShader,l.update(x),ue=l.getVertexShaderID(x),Y=l.getFragmentShaderID(x);const ee=i.getRenderTarget(),oe=i.state.buffers.depth.getReversed(),fe=F.isInstancedMesh===!0,ge=F.isBatchedMesh===!0,Pe=!!x.map,Te=!!x.matcap,O=!!k,B=!!x.aoMap,X=!!x.lightMap,W=!!x.bumpMap,U=!!x.normalMap,K=!!x.displacementMap,te=!!x.emissiveMap,se=!!x.metalnessMap,Re=!!x.roughnessMap,Be=x.anisotropy>0,T=x.clearcoat>0,b=x.dispersion>0,z=x.iridescence>0,J=x.sheen>0,he=x.transmission>0,ie=Be&&!!x.anisotropyMap,Ee=T&&!!x.clearcoatMap,ve=T&&!!x.clearcoatNormalMap,ke=T&&!!x.clearcoatRoughnessMap,Ne=z&&!!x.iridescenceMap,_e=z&&!!x.iridescenceThicknessMap,Ie=J&&!!x.sheenColorMap,Qe=J&&!!x.sheenRoughnessMap,$e=!!x.specularMap,Le=!!x.specularColorMap,ot=!!x.specularIntensityMap,j=he&&!!x.transmissionMap,ye=he&&!!x.thicknessMap,Ce=!!x.gradientMap,Ve=!!x.alphaMap,xe=x.alphaTest>0,de=!!x.alphaHash,We=!!x.extensions;let lt=Ki;x.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(lt=i.toneMapping);const Et={shaderID:G,shaderType:x.type,shaderName:x.name,vertexShader:Me,fragmentShader:le,defines:x.defines,customVertexShaderID:ue,customFragmentShaderID:Y,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:f,batching:ge,batchingColor:ge&&F._colorsTexture!==null,instancing:fe,instancingColor:fe&&F.instanceColor!==null,instancingMorph:fe&&F.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:ee===null?i.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:In,alphaToCoverage:!!x.alphaToCoverage,map:Pe,matcap:Te,envMap:O,envMapMode:O&&k.mapping,envMapCubeUVHeight:D,aoMap:B,lightMap:X,bumpMap:W,normalMap:U,displacementMap:d&&K,emissiveMap:te,normalMapObjectSpace:U&&x.normalMapType===Uv,normalMapTangentSpace:U&&x.normalMapType===ac,metalnessMap:se,roughnessMap:Re,anisotropy:Be,anisotropyMap:ie,clearcoat:T,clearcoatMap:Ee,clearcoatNormalMap:ve,clearcoatRoughnessMap:ke,dispersion:b,iridescence:z,iridescenceMap:Ne,iridescenceThicknessMap:_e,sheen:J,sheenColorMap:Ie,sheenRoughnessMap:Qe,specularMap:$e,specularColorMap:Le,specularIntensityMap:ot,transmission:he,transmissionMap:j,thicknessMap:ye,gradientMap:Ce,opaque:x.transparent===!1&&x.blending===Fs&&x.alphaToCoverage===!1,alphaMap:Ve,alphaTest:xe,alphaHash:de,combine:x.combine,mapUv:Pe&&v(x.map.channel),aoMapUv:B&&v(x.aoMap.channel),lightMapUv:X&&v(x.lightMap.channel),bumpMapUv:W&&v(x.bumpMap.channel),normalMapUv:U&&v(x.normalMap.channel),displacementMapUv:K&&v(x.displacementMap.channel),emissiveMapUv:te&&v(x.emissiveMap.channel),metalnessMapUv:se&&v(x.metalnessMap.channel),roughnessMapUv:Re&&v(x.roughnessMap.channel),anisotropyMapUv:ie&&v(x.anisotropyMap.channel),clearcoatMapUv:Ee&&v(x.clearcoatMap.channel),clearcoatNormalMapUv:ve&&v(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ke&&v(x.clearcoatRoughnessMap.channel),iridescenceMapUv:Ne&&v(x.iridescenceMap.channel),iridescenceThicknessMapUv:_e&&v(x.iridescenceThicknessMap.channel),sheenColorMapUv:Ie&&v(x.sheenColorMap.channel),sheenRoughnessMapUv:Qe&&v(x.sheenRoughnessMap.channel),specularMapUv:$e&&v(x.specularMap.channel),specularColorMapUv:Le&&v(x.specularColorMap.channel),specularIntensityMapUv:ot&&v(x.specularIntensityMap.channel),transmissionMapUv:j&&v(x.transmissionMap.channel),thicknessMapUv:ye&&v(x.thicknessMap.channel),alphaMapUv:Ve&&v(x.alphaMap.channel),vertexTangents:!!H.attributes.tangent&&(U||Be),vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!H.attributes.uv&&(Pe||Ve),fog:!!V,useFog:x.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:x.flatShading===!0&&x.wireframe===!1,sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:oe,skinning:F.isSkinnedMesh===!0,morphTargets:H.morphAttributes.position!==void 0,morphNormals:H.morphAttributes.normal!==void 0,morphColors:H.morphAttributes.color!==void 0,morphTargetsCount:ne,morphTextureStride:ce,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:lt,decodeVideoTexture:Pe&&x.map.isVideoTexture===!0&&wt.getTransfer(x.map.colorSpace)===Vt,decodeVideoTextureEmissive:te&&x.emissiveMap.isVideoTexture===!0&&wt.getTransfer(x.emissiveMap.colorSpace)===Vt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===vt,flipSided:x.side===yn,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:We&&x.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(We&&x.extensions.multiDraw===!0||ge)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Et.vertexUv1s=c.has(1),Et.vertexUv2s=c.has(2),Et.vertexUv3s=c.has(3),c.clear(),Et}function p(x){const S=[];if(x.shaderID?S.push(x.shaderID):(S.push(x.customVertexShaderID),S.push(x.customFragmentShaderID)),x.defines!==void 0)for(const R in x.defines)S.push(R),S.push(x.defines[R]);return x.isRawShaderMaterial===!1&&(M(S,x),y(S,x),S.push(i.outputColorSpace)),S.push(x.customProgramCacheKey),S.join()}function M(x,S){x.push(S.precision),x.push(S.outputColorSpace),x.push(S.envMapMode),x.push(S.envMapCubeUVHeight),x.push(S.mapUv),x.push(S.alphaMapUv),x.push(S.lightMapUv),x.push(S.aoMapUv),x.push(S.bumpMapUv),x.push(S.normalMapUv),x.push(S.displacementMapUv),x.push(S.emissiveMapUv),x.push(S.metalnessMapUv),x.push(S.roughnessMapUv),x.push(S.anisotropyMapUv),x.push(S.clearcoatMapUv),x.push(S.clearcoatNormalMapUv),x.push(S.clearcoatRoughnessMapUv),x.push(S.iridescenceMapUv),x.push(S.iridescenceThicknessMapUv),x.push(S.sheenColorMapUv),x.push(S.sheenRoughnessMapUv),x.push(S.specularMapUv),x.push(S.specularColorMapUv),x.push(S.specularIntensityMapUv),x.push(S.transmissionMapUv),x.push(S.thicknessMapUv),x.push(S.combine),x.push(S.fogExp2),x.push(S.sizeAttenuation),x.push(S.morphTargetsCount),x.push(S.morphAttributeCount),x.push(S.numDirLights),x.push(S.numPointLights),x.push(S.numSpotLights),x.push(S.numSpotLightMaps),x.push(S.numHemiLights),x.push(S.numRectAreaLights),x.push(S.numDirLightShadows),x.push(S.numPointLightShadows),x.push(S.numSpotLightShadows),x.push(S.numSpotLightShadowsWithMaps),x.push(S.numLightProbes),x.push(S.shadowMapType),x.push(S.toneMapping),x.push(S.numClippingPlanes),x.push(S.numClipIntersection),x.push(S.depthPacking)}function y(x,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),S.gradientMap&&a.enable(22),x.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),x.push(a.mask)}function _(x){const S=m[x.type];let R;if(S){const N=wi[S];R=md.clone(N.uniforms)}else R=x.uniforms;return R}function A(x,S){let R;for(let N=0,F=u.length;N<F;N++){const V=u[N];if(V.cacheKey===S){R=V,++R.usedTimes;break}}return R===void 0&&(R=new lw(i,S,x,s),u.push(R)),R}function E(x){if(--x.usedTimes===0){const S=u.indexOf(x);u[S]=u[u.length-1],u.pop(),x.destroy()}}function w(x){l.remove(x)}function P(){l.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:_,acquireProgram:A,releaseProgram:E,releaseShaderCache:w,programs:u,dispose:P}}function fw(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function r(o,a,l){i.get(o)[a]=l}function s(){i=new WeakMap}return{has:e,get:t,remove:n,update:r,dispose:s}}function pw(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function gp(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function vp(){const i=[];let e=0;const t=[],n=[],r=[];function s(){e=0,t.length=0,n.length=0,r.length=0}function o(h,d,f,m,v,g){let p=i[e];return p===void 0?(p={id:h.id,object:h,geometry:d,material:f,groupOrder:m,renderOrder:h.renderOrder,z:v,group:g},i[e]=p):(p.id=h.id,p.object=h,p.geometry=d,p.material=f,p.groupOrder=m,p.renderOrder=h.renderOrder,p.z=v,p.group=g),e++,p}function a(h,d,f,m,v,g){const p=o(h,d,f,m,v,g);f.transmission>0?n.push(p):f.transparent===!0?r.push(p):t.push(p)}function l(h,d,f,m,v,g){const p=o(h,d,f,m,v,g);f.transmission>0?n.unshift(p):f.transparent===!0?r.unshift(p):t.unshift(p)}function c(h,d){t.length>1&&t.sort(h||pw),n.length>1&&n.sort(d||gp),r.length>1&&r.sort(d||gp)}function u(){for(let h=e,d=i.length;h<d;h++){const f=i[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:r,init:s,push:a,unshift:l,finish:u,sort:c}}function mw(){let i=new WeakMap;function e(n,r){const s=i.get(n);let o;return s===void 0?(o=new vp,i.set(n,[o])):r>=s.length?(o=new vp,s.push(o)):o=s[r],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function gw(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new C,color:new Oe};break;case"SpotLight":t={position:new C,direction:new C,color:new Oe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new C,color:new Oe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new C,skyColor:new Oe,groundColor:new Oe};break;case"RectAreaLight":t={color:new Oe,position:new C,halfWidth:new C,halfHeight:new C};break}return i[e.id]=t,t}}}function vw(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new me};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new me};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new me,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let _w=0;function xw(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function yw(i){const e=new gw,t=vw(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new C);const r=new C,s=new Ye,o=new Ye;function a(c){let u=0,h=0,d=0;for(let x=0;x<9;x++)n.probe[x].set(0,0,0);let f=0,m=0,v=0,g=0,p=0,M=0,y=0,_=0,A=0,E=0,w=0;c.sort(xw);for(let x=0,S=c.length;x<S;x++){const R=c[x],N=R.color,F=R.intensity,V=R.distance,H=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)u+=N.r*F,h+=N.g*F,d+=N.b*F;else if(R.isLightProbe){for(let L=0;L<9;L++)n.probe[L].addScaledVector(R.sh.coefficients[L],F);w++}else if(R.isDirectionalLight){const L=e.get(R);if(L.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){const k=R.shadow,D=t.get(R);D.shadowIntensity=k.intensity,D.shadowBias=k.bias,D.shadowNormalBias=k.normalBias,D.shadowRadius=k.radius,D.shadowMapSize=k.mapSize,n.directionalShadow[f]=D,n.directionalShadowMap[f]=H,n.directionalShadowMatrix[f]=R.shadow.matrix,M++}n.directional[f]=L,f++}else if(R.isSpotLight){const L=e.get(R);L.position.setFromMatrixPosition(R.matrixWorld),L.color.copy(N).multiplyScalar(F),L.distance=V,L.coneCos=Math.cos(R.angle),L.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),L.decay=R.decay,n.spot[v]=L;const k=R.shadow;if(R.map&&(n.spotLightMap[A]=R.map,A++,k.updateMatrices(R),R.castShadow&&E++),n.spotLightMatrix[v]=k.matrix,R.castShadow){const D=t.get(R);D.shadowIntensity=k.intensity,D.shadowBias=k.bias,D.shadowNormalBias=k.normalBias,D.shadowRadius=k.radius,D.shadowMapSize=k.mapSize,n.spotShadow[v]=D,n.spotShadowMap[v]=H,_++}v++}else if(R.isRectAreaLight){const L=e.get(R);L.color.copy(N).multiplyScalar(F),L.halfWidth.set(R.width*.5,0,0),L.halfHeight.set(0,R.height*.5,0),n.rectArea[g]=L,g++}else if(R.isPointLight){const L=e.get(R);if(L.color.copy(R.color).multiplyScalar(R.intensity),L.distance=R.distance,L.decay=R.decay,R.castShadow){const k=R.shadow,D=t.get(R);D.shadowIntensity=k.intensity,D.shadowBias=k.bias,D.shadowNormalBias=k.normalBias,D.shadowRadius=k.radius,D.shadowMapSize=k.mapSize,D.shadowCameraNear=k.camera.near,D.shadowCameraFar=k.camera.far,n.pointShadow[m]=D,n.pointShadowMap[m]=H,n.pointShadowMatrix[m]=R.shadow.matrix,y++}n.point[m]=L,m++}else if(R.isHemisphereLight){const L=e.get(R);L.skyColor.copy(R.color).multiplyScalar(F),L.groundColor.copy(R.groundColor).multiplyScalar(F),n.hemi[p]=L,p++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ue.LTC_FLOAT_1,n.rectAreaLTC2=Ue.LTC_FLOAT_2):(n.rectAreaLTC1=Ue.LTC_HALF_1,n.rectAreaLTC2=Ue.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;const P=n.hash;(P.directionalLength!==f||P.pointLength!==m||P.spotLength!==v||P.rectAreaLength!==g||P.hemiLength!==p||P.numDirectionalShadows!==M||P.numPointShadows!==y||P.numSpotShadows!==_||P.numSpotMaps!==A||P.numLightProbes!==w)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=g,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=_+A-E,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=w,P.directionalLength=f,P.pointLength=m,P.spotLength=v,P.rectAreaLength=g,P.hemiLength=p,P.numDirectionalShadows=M,P.numPointShadows=y,P.numSpotShadows=_,P.numSpotMaps=A,P.numLightProbes=w,n.version=_w++)}function l(c,u){let h=0,d=0,f=0,m=0,v=0;const g=u.matrixWorldInverse;for(let p=0,M=c.length;p<M;p++){const y=c[p];if(y.isDirectionalLight){const _=n.directional[h];_.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(r),_.direction.transformDirection(g),h++}else if(y.isSpotLight){const _=n.spot[f];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),_.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(r),_.direction.transformDirection(g),f++}else if(y.isRectAreaLight){const _=n.rectArea[m];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),o.identity(),s.copy(y.matrixWorld),s.premultiply(g),o.extractRotation(s),_.halfWidth.set(y.width*.5,0,0),_.halfHeight.set(0,y.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),m++}else if(y.isPointLight){const _=n.point[d];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),d++}else if(y.isHemisphereLight){const _=n.hemi[v];_.direction.setFromMatrixPosition(y.matrixWorld),_.direction.transformDirection(g),v++}}}return{setup:a,setupView:l,state:n}}function _p(i){const e=new yw(i),t=[],n=[];function r(u){c.camera=u,t.length=0,n.length=0}function s(u){t.push(u)}function o(u){n.push(u)}function a(){e.setup(t)}function l(u){e.setupView(t,u)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:r,state:c,setupLights:a,setupLightsView:l,pushLight:s,pushShadow:o}}function Mw(i){let e=new WeakMap;function t(r,s=0){const o=e.get(r);let a;return o===void 0?(a=new _p(i),e.set(r,[a])):s>=o.length?(a=new _p(i),o.push(a)):a=o[s],a}function n(){e=new WeakMap}return{get:t,dispose:n}}const Sw=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ww=`uniform sampler2D shadow_pass;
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
}`;function bw(i,e,t){let n=new vd;const r=new me,s=new me,o=new Nt,a=new yx({depthPacking:Nv}),l=new Mx,c={},u=t.maxTextureSize,h={[pi]:yn,[yn]:pi,[vt]:vt},d=new si({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new me},radius:{value:4}},vertexShader:Sw,fragmentShader:ww}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const m=new gt;m.setAttribute("position",new Ct(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new De(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=id;let p=this.type;this.render=function(E,w,P){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;const x=i.getRenderTarget(),S=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),N=i.state;N.setBlending(br),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const F=p!==Wi&&this.type===Wi,V=p===Wi&&this.type!==Wi;for(let H=0,L=E.length;H<L;H++){const k=E[H],D=k.shadow;if(D===void 0){console.warn("THREE.WebGLShadowMap:",k,"has no shadow.");continue}if(D.autoUpdate===!1&&D.needsUpdate===!1)continue;r.copy(D.mapSize);const G=D.getFrameExtents();if(r.multiply(G),s.copy(D.mapSize),(r.x>u||r.y>u)&&(r.x>u&&(s.x=Math.floor(u/G.x),r.x=s.x*G.x,D.mapSize.x=s.x),r.y>u&&(s.y=Math.floor(u/G.y),r.y=s.y*G.y,D.mapSize.y=s.y)),D.map===null||F===!0||V===!0){const ne=this.type!==Wi?{minFilter:cn,magFilter:cn}:{};D.map!==null&&D.map.dispose(),D.map=new Ri(r.x,r.y,ne),D.map.texture.name=k.name+".shadowMap",D.camera.updateProjectionMatrix()}i.setRenderTarget(D.map),i.clear();const q=D.getViewportCount();for(let ne=0;ne<q;ne++){const ce=D.getViewport(ne);o.set(s.x*ce.x,s.y*ce.y,s.x*ce.z,s.y*ce.w),N.viewport(o),D.updateMatrices(k,ne),n=D.getFrustum(),_(w,P,D.camera,k,this.type)}D.isPointLightShadow!==!0&&this.type===Wi&&M(D,P),D.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(x,S,R)};function M(E,w){const P=e.update(v);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Ri(r.x,r.y)),d.uniforms.shadow_pass.value=E.map.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(w,null,P,d,v,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(w,null,P,f,v,null)}function y(E,w,P,x){let S=null;const R=P.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(R!==void 0)S=R;else if(S=P.isPointLight===!0?l:a,i.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0||w.alphaToCoverage===!0){const N=S.uuid,F=w.uuid;let V=c[N];V===void 0&&(V={},c[N]=V);let H=V[F];H===void 0&&(H=S.clone(),V[F]=H,w.addEventListener("dispose",A)),S=H}if(S.visible=w.visible,S.wireframe=w.wireframe,x===Wi?S.side=w.shadowSide!==null?w.shadowSide:w.side:S.side=w.shadowSide!==null?w.shadowSide:h[w.side],S.alphaMap=w.alphaMap,S.alphaTest=w.alphaToCoverage===!0?.5:w.alphaTest,S.map=w.map,S.clipShadows=w.clipShadows,S.clippingPlanes=w.clippingPlanes,S.clipIntersection=w.clipIntersection,S.displacementMap=w.displacementMap,S.displacementScale=w.displacementScale,S.displacementBias=w.displacementBias,S.wireframeLinewidth=w.wireframeLinewidth,S.linewidth=w.linewidth,P.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const N=i.properties.get(S);N.light=P}return S}function _(E,w,P,x,S){if(E.visible===!1)return;if(E.layers.test(w.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&S===Wi)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,E.matrixWorld);const F=e.update(E),V=E.material;if(Array.isArray(V)){const H=F.groups;for(let L=0,k=H.length;L<k;L++){const D=H[L],G=V[D.materialIndex];if(G&&G.visible){const q=y(E,G,x,S);E.onBeforeShadow(i,E,w,P,F,q,D),i.renderBufferDirect(P,null,F,q,E,D),E.onAfterShadow(i,E,w,P,F,q,D)}}}else if(V.visible){const H=y(E,V,x,S);E.onBeforeShadow(i,E,w,P,F,H,null),i.renderBufferDirect(P,null,F,H,E,null),E.onAfterShadow(i,E,w,P,F,H,null)}}const N=E.children;for(let F=0,V=N.length;F<V;F++)_(N[F],w,P,x,S)}function A(E){E.target.removeEventListener("dispose",A);for(const P in c){const x=c[P],S=E.target.uuid;S in x&&(x[S].dispose(),delete x[S])}}}const Tw={[Wu]:Xu,[qu]:Yu,[$u]:Zu,[Gs]:ju,[Xu]:Wu,[Yu]:qu,[Zu]:$u,[ju]:Gs};function Ew(i,e){function t(){let j=!1;const ye=new Nt;let Ce=null;const Ve=new Nt(0,0,0,0);return{setMask:function(xe){Ce!==xe&&!j&&(i.colorMask(xe,xe,xe,xe),Ce=xe)},setLocked:function(xe){j=xe},setClear:function(xe,de,We,lt,Et){Et===!0&&(xe*=lt,de*=lt,We*=lt),ye.set(xe,de,We,lt),Ve.equals(ye)===!1&&(i.clearColor(xe,de,We,lt),Ve.copy(ye))},reset:function(){j=!1,Ce=null,Ve.set(-1,0,0,0)}}}function n(){let j=!1,ye=!1,Ce=null,Ve=null,xe=null;return{setReversed:function(de){if(ye!==de){const We=e.get("EXT_clip_control");de?We.clipControlEXT(We.LOWER_LEFT_EXT,We.ZERO_TO_ONE_EXT):We.clipControlEXT(We.LOWER_LEFT_EXT,We.NEGATIVE_ONE_TO_ONE_EXT),ye=de;const lt=xe;xe=null,this.setClear(lt)}},getReversed:function(){return ye},setTest:function(de){de?ee(i.DEPTH_TEST):oe(i.DEPTH_TEST)},setMask:function(de){Ce!==de&&!j&&(i.depthMask(de),Ce=de)},setFunc:function(de){if(ye&&(de=Tw[de]),Ve!==de){switch(de){case Wu:i.depthFunc(i.NEVER);break;case Xu:i.depthFunc(i.ALWAYS);break;case qu:i.depthFunc(i.LESS);break;case Gs:i.depthFunc(i.LEQUAL);break;case $u:i.depthFunc(i.EQUAL);break;case ju:i.depthFunc(i.GEQUAL);break;case Yu:i.depthFunc(i.GREATER);break;case Zu:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Ve=de}},setLocked:function(de){j=de},setClear:function(de){xe!==de&&(ye&&(de=1-de),i.clearDepth(de),xe=de)},reset:function(){j=!1,Ce=null,Ve=null,xe=null,ye=!1}}}function r(){let j=!1,ye=null,Ce=null,Ve=null,xe=null,de=null,We=null,lt=null,Et=null;return{setTest:function($){j||($?ee(i.STENCIL_TEST):oe(i.STENCIL_TEST))},setMask:function($){ye!==$&&!j&&(i.stencilMask($),ye=$)},setFunc:function($,pe,be){(Ce!==$||Ve!==pe||xe!==be)&&(i.stencilFunc($,pe,be),Ce=$,Ve=pe,xe=be)},setOp:function($,pe,be){(de!==$||We!==pe||lt!==be)&&(i.stencilOp($,pe,be),de=$,We=pe,lt=be)},setLocked:function($){j=$},setClear:function($){Et!==$&&(i.clearStencil($),Et=$)},reset:function(){j=!1,ye=null,Ce=null,Ve=null,xe=null,de=null,We=null,lt=null,Et=null}}}const s=new t,o=new n,a=new r,l=new WeakMap,c=new WeakMap;let u={},h={},d=new WeakMap,f=[],m=null,v=!1,g=null,p=null,M=null,y=null,_=null,A=null,E=null,w=new Oe(0,0,0),P=0,x=!1,S=null,R=null,N=null,F=null,V=null;const H=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let L=!1,k=0;const D=i.getParameter(i.VERSION);D.indexOf("WebGL")!==-1?(k=parseFloat(/^WebGL (\d)/.exec(D)[1]),L=k>=1):D.indexOf("OpenGL ES")!==-1&&(k=parseFloat(/^OpenGL ES (\d)/.exec(D)[1]),L=k>=2);let G=null,q={};const ne=i.getParameter(i.SCISSOR_BOX),ce=i.getParameter(i.VIEWPORT),Me=new Nt().fromArray(ne),le=new Nt().fromArray(ce);function ue(j,ye,Ce,Ve){const xe=new Uint8Array(4),de=i.createTexture();i.bindTexture(j,de),i.texParameteri(j,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(j,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let We=0;We<Ce;We++)j===i.TEXTURE_3D||j===i.TEXTURE_2D_ARRAY?i.texImage3D(ye,0,i.RGBA,1,1,Ve,0,i.RGBA,i.UNSIGNED_BYTE,xe):i.texImage2D(ye+We,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,xe);return de}const Y={};Y[i.TEXTURE_2D]=ue(i.TEXTURE_2D,i.TEXTURE_2D,1),Y[i.TEXTURE_CUBE_MAP]=ue(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Y[i.TEXTURE_2D_ARRAY]=ue(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Y[i.TEXTURE_3D]=ue(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ee(i.DEPTH_TEST),o.setFunc(Gs),W(!1),U(jd),ee(i.CULL_FACE),B(br);function ee(j){u[j]!==!0&&(i.enable(j),u[j]=!0)}function oe(j){u[j]!==!1&&(i.disable(j),u[j]=!1)}function fe(j,ye){return h[j]!==ye?(i.bindFramebuffer(j,ye),h[j]=ye,j===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=ye),j===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=ye),!0):!1}function ge(j,ye){let Ce=f,Ve=!1;if(j){Ce=d.get(ye),Ce===void 0&&(Ce=[],d.set(ye,Ce));const xe=j.textures;if(Ce.length!==xe.length||Ce[0]!==i.COLOR_ATTACHMENT0){for(let de=0,We=xe.length;de<We;de++)Ce[de]=i.COLOR_ATTACHMENT0+de;Ce.length=xe.length,Ve=!0}}else Ce[0]!==i.BACK&&(Ce[0]=i.BACK,Ve=!0);Ve&&i.drawBuffers(Ce)}function Pe(j){return m!==j?(i.useProgram(j),m=j,!0):!1}const Te={[Xr]:i.FUNC_ADD,[nv]:i.FUNC_SUBTRACT,[iv]:i.FUNC_REVERSE_SUBTRACT};Te[rv]=i.MIN,Te[sv]=i.MAX;const O={[ov]:i.ZERO,[av]:i.ONE,[lv]:i.SRC_COLOR,[Hu]:i.SRC_ALPHA,[pv]:i.SRC_ALPHA_SATURATE,[dv]:i.DST_COLOR,[uv]:i.DST_ALPHA,[cv]:i.ONE_MINUS_SRC_COLOR,[Gu]:i.ONE_MINUS_SRC_ALPHA,[fv]:i.ONE_MINUS_DST_COLOR,[hv]:i.ONE_MINUS_DST_ALPHA,[mv]:i.CONSTANT_COLOR,[gv]:i.ONE_MINUS_CONSTANT_COLOR,[vv]:i.CONSTANT_ALPHA,[_v]:i.ONE_MINUS_CONSTANT_ALPHA};function B(j,ye,Ce,Ve,xe,de,We,lt,Et,$){if(j===br){v===!0&&(oe(i.BLEND),v=!1);return}if(v===!1&&(ee(i.BLEND),v=!0),j!==tv){if(j!==g||$!==x){if((p!==Xr||_!==Xr)&&(i.blendEquation(i.FUNC_ADD),p=Xr,_=Xr),$)switch(j){case Fs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Yd:i.blendFunc(i.ONE,i.ONE);break;case Zd:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Kd:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",j);break}else switch(j){case Fs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Yd:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Zd:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Kd:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",j);break}M=null,y=null,A=null,E=null,w.set(0,0,0),P=0,g=j,x=$}return}xe=xe||ye,de=de||Ce,We=We||Ve,(ye!==p||xe!==_)&&(i.blendEquationSeparate(Te[ye],Te[xe]),p=ye,_=xe),(Ce!==M||Ve!==y||de!==A||We!==E)&&(i.blendFuncSeparate(O[Ce],O[Ve],O[de],O[We]),M=Ce,y=Ve,A=de,E=We),(lt.equals(w)===!1||Et!==P)&&(i.blendColor(lt.r,lt.g,lt.b,Et),w.copy(lt),P=Et),g=j,x=!1}function X(j,ye){j.side===vt?oe(i.CULL_FACE):ee(i.CULL_FACE);let Ce=j.side===yn;ye&&(Ce=!Ce),W(Ce),j.blending===Fs&&j.transparent===!1?B(br):B(j.blending,j.blendEquation,j.blendSrc,j.blendDst,j.blendEquationAlpha,j.blendSrcAlpha,j.blendDstAlpha,j.blendColor,j.blendAlpha,j.premultipliedAlpha),o.setFunc(j.depthFunc),o.setTest(j.depthTest),o.setMask(j.depthWrite),s.setMask(j.colorWrite);const Ve=j.stencilWrite;a.setTest(Ve),Ve&&(a.setMask(j.stencilWriteMask),a.setFunc(j.stencilFunc,j.stencilRef,j.stencilFuncMask),a.setOp(j.stencilFail,j.stencilZFail,j.stencilZPass)),te(j.polygonOffset,j.polygonOffsetFactor,j.polygonOffsetUnits),j.alphaToCoverage===!0?ee(i.SAMPLE_ALPHA_TO_COVERAGE):oe(i.SAMPLE_ALPHA_TO_COVERAGE)}function W(j){S!==j&&(j?i.frontFace(i.CW):i.frontFace(i.CCW),S=j)}function U(j){j!==J0?(ee(i.CULL_FACE),j!==R&&(j===jd?i.cullFace(i.BACK):j===Q0?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):oe(i.CULL_FACE),R=j}function K(j){j!==N&&(L&&i.lineWidth(j),N=j)}function te(j,ye,Ce){j?(ee(i.POLYGON_OFFSET_FILL),(F!==ye||V!==Ce)&&(i.polygonOffset(ye,Ce),F=ye,V=Ce)):oe(i.POLYGON_OFFSET_FILL)}function se(j){j?ee(i.SCISSOR_TEST):oe(i.SCISSOR_TEST)}function Re(j){j===void 0&&(j=i.TEXTURE0+H-1),G!==j&&(i.activeTexture(j),G=j)}function Be(j,ye,Ce){Ce===void 0&&(G===null?Ce=i.TEXTURE0+H-1:Ce=G);let Ve=q[Ce];Ve===void 0&&(Ve={type:void 0,texture:void 0},q[Ce]=Ve),(Ve.type!==j||Ve.texture!==ye)&&(G!==Ce&&(i.activeTexture(Ce),G=Ce),i.bindTexture(j,ye||Y[j]),Ve.type=j,Ve.texture=ye)}function T(){const j=q[G];j!==void 0&&j.type!==void 0&&(i.bindTexture(j.type,null),j.type=void 0,j.texture=void 0)}function b(){try{i.compressedTexImage2D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function z(){try{i.compressedTexImage3D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function J(){try{i.texSubImage2D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function he(){try{i.texSubImage3D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function ie(){try{i.compressedTexSubImage2D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function Ee(){try{i.compressedTexSubImage3D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function ve(){try{i.texStorage2D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function ke(){try{i.texStorage3D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function Ne(){try{i.texImage2D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function _e(){try{i.texImage3D(...arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function Ie(j){Me.equals(j)===!1&&(i.scissor(j.x,j.y,j.z,j.w),Me.copy(j))}function Qe(j){le.equals(j)===!1&&(i.viewport(j.x,j.y,j.z,j.w),le.copy(j))}function $e(j,ye){let Ce=c.get(ye);Ce===void 0&&(Ce=new WeakMap,c.set(ye,Ce));let Ve=Ce.get(j);Ve===void 0&&(Ve=i.getUniformBlockIndex(ye,j.name),Ce.set(j,Ve))}function Le(j,ye){const Ve=c.get(ye).get(j);l.get(ye)!==Ve&&(i.uniformBlockBinding(ye,Ve,j.__bindingPointIndex),l.set(ye,Ve))}function ot(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},G=null,q={},h={},d=new WeakMap,f=[],m=null,v=!1,g=null,p=null,M=null,y=null,_=null,A=null,E=null,w=new Oe(0,0,0),P=0,x=!1,S=null,R=null,N=null,F=null,V=null,Me.set(0,0,i.canvas.width,i.canvas.height),le.set(0,0,i.canvas.width,i.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:ee,disable:oe,bindFramebuffer:fe,drawBuffers:ge,useProgram:Pe,setBlending:B,setMaterial:X,setFlipSided:W,setCullFace:U,setLineWidth:K,setPolygonOffset:te,setScissorTest:se,activeTexture:Re,bindTexture:Be,unbindTexture:T,compressedTexImage2D:b,compressedTexImage3D:z,texImage2D:Ne,texImage3D:_e,updateUBOMapping:$e,uniformBlockBinding:Le,texStorage2D:ve,texStorage3D:ke,texSubImage2D:J,texSubImage3D:he,compressedTexSubImage2D:ie,compressedTexSubImage3D:Ee,scissor:Ie,viewport:Qe,reset:ot}}function Aw(i,e,t,n,r,s,o){const a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new me,u=new WeakMap;let h;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(T,b){return f?new OffscreenCanvas(T,b):oa("canvas")}function v(T,b,z){let J=1;const he=Be(T);if((he.width>z||he.height>z)&&(J=z/Math.max(he.width,he.height)),J<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const ie=Math.floor(J*he.width),Ee=Math.floor(J*he.height);h===void 0&&(h=m(ie,Ee));const ve=b?m(ie,Ee):h;return ve.width=ie,ve.height=Ee,ve.getContext("2d").drawImage(T,0,0,ie,Ee),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+he.width+"x"+he.height+") to ("+ie+"x"+Ee+")."),ve}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+he.width+"x"+he.height+")."),T;return T}function g(T){return T.generateMipmaps}function p(T){i.generateMipmap(T)}function M(T){return T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?i.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(T,b,z,J,he=!1){if(T!==null){if(i[T]!==void 0)return i[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let ie=b;if(b===i.RED&&(z===i.FLOAT&&(ie=i.R32F),z===i.HALF_FLOAT&&(ie=i.R16F),z===i.UNSIGNED_BYTE&&(ie=i.R8)),b===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(ie=i.R8UI),z===i.UNSIGNED_SHORT&&(ie=i.R16UI),z===i.UNSIGNED_INT&&(ie=i.R32UI),z===i.BYTE&&(ie=i.R8I),z===i.SHORT&&(ie=i.R16I),z===i.INT&&(ie=i.R32I)),b===i.RG&&(z===i.FLOAT&&(ie=i.RG32F),z===i.HALF_FLOAT&&(ie=i.RG16F),z===i.UNSIGNED_BYTE&&(ie=i.RG8)),b===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&(ie=i.RG8UI),z===i.UNSIGNED_SHORT&&(ie=i.RG16UI),z===i.UNSIGNED_INT&&(ie=i.RG32UI),z===i.BYTE&&(ie=i.RG8I),z===i.SHORT&&(ie=i.RG16I),z===i.INT&&(ie=i.RG32I)),b===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&(ie=i.RGB8UI),z===i.UNSIGNED_SHORT&&(ie=i.RGB16UI),z===i.UNSIGNED_INT&&(ie=i.RGB32UI),z===i.BYTE&&(ie=i.RGB8I),z===i.SHORT&&(ie=i.RGB16I),z===i.INT&&(ie=i.RGB32I)),b===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&(ie=i.RGBA8UI),z===i.UNSIGNED_SHORT&&(ie=i.RGBA16UI),z===i.UNSIGNED_INT&&(ie=i.RGBA32UI),z===i.BYTE&&(ie=i.RGBA8I),z===i.SHORT&&(ie=i.RGBA16I),z===i.INT&&(ie=i.RGBA32I)),b===i.RGB&&(z===i.UNSIGNED_INT_5_9_9_9_REV&&(ie=i.RGB9_E5),z===i.UNSIGNED_INT_10F_11F_11F_REV&&(ie=i.R11F_G11F_B10F)),b===i.RGBA){const Ee=he?Ol:wt.getTransfer(J);z===i.FLOAT&&(ie=i.RGBA32F),z===i.HALF_FLOAT&&(ie=i.RGBA16F),z===i.UNSIGNED_BYTE&&(ie=Ee===Vt?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT_4_4_4_4&&(ie=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(ie=i.RGB5_A1)}return(ie===i.R16F||ie===i.R32F||ie===i.RG16F||ie===i.RG32F||ie===i.RGBA16F||ie===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ie}function _(T,b){let z;return T?b===null||b===Ar||b===na?z=i.DEPTH24_STENCIL8:b===fi?z=i.DEPTH32F_STENCIL8:b===ta&&(z=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Ar||b===na?z=i.DEPTH_COMPONENT24:b===fi?z=i.DEPTH_COMPONENT32F:b===ta&&(z=i.DEPTH_COMPONENT16),z}function A(T,b){return g(T)===!0||T.isFramebufferTexture&&T.minFilter!==cn&&T.minFilter!==Pn?Math.log2(Math.max(b.width,b.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?b.mipmaps.length:1}function E(T){const b=T.target;b.removeEventListener("dispose",E),P(b),b.isVideoTexture&&u.delete(b)}function w(T){const b=T.target;b.removeEventListener("dispose",w),S(b)}function P(T){const b=n.get(T);if(b.__webglInit===void 0)return;const z=T.source,J=d.get(z);if(J){const he=J[b.__cacheKey];he.usedTimes--,he.usedTimes===0&&x(T),Object.keys(J).length===0&&d.delete(z)}n.remove(T)}function x(T){const b=n.get(T);i.deleteTexture(b.__webglTexture);const z=T.source,J=d.get(z);delete J[b.__cacheKey],o.memory.textures--}function S(T){const b=n.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),n.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(b.__webglFramebuffer[J]))for(let he=0;he<b.__webglFramebuffer[J].length;he++)i.deleteFramebuffer(b.__webglFramebuffer[J][he]);else i.deleteFramebuffer(b.__webglFramebuffer[J]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[J])}else{if(Array.isArray(b.__webglFramebuffer))for(let J=0;J<b.__webglFramebuffer.length;J++)i.deleteFramebuffer(b.__webglFramebuffer[J]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let J=0;J<b.__webglColorRenderbuffer.length;J++)b.__webglColorRenderbuffer[J]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[J]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const z=T.textures;for(let J=0,he=z.length;J<he;J++){const ie=n.get(z[J]);ie.__webglTexture&&(i.deleteTexture(ie.__webglTexture),o.memory.textures--),n.remove(z[J])}n.remove(T)}let R=0;function N(){R=0}function F(){const T=R;return T>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+r.maxTextures),R+=1,T}function V(T){const b=[];return b.push(T.wrapS),b.push(T.wrapT),b.push(T.wrapR||0),b.push(T.magFilter),b.push(T.minFilter),b.push(T.anisotropy),b.push(T.internalFormat),b.push(T.format),b.push(T.type),b.push(T.generateMipmaps),b.push(T.premultiplyAlpha),b.push(T.flipY),b.push(T.unpackAlignment),b.push(T.colorSpace),b.join()}function H(T,b){const z=n.get(T);if(T.isVideoTexture&&se(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&z.__version!==T.version){const J=T.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(z,T,b);return}}else T.isExternalTexture&&(z.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+b)}function L(T,b){const z=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&z.__version!==T.version){Y(z,T,b);return}t.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+b)}function k(T,b){const z=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&z.__version!==T.version){Y(z,T,b);return}t.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+b)}function D(T,b){const z=n.get(T);if(T.version>0&&z.__version!==T.version){ee(z,T,b);return}t.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+b)}const G={[qs]:i.REPEAT,[vr]:i.CLAMP_TO_EDGE,[Nl]:i.MIRRORED_REPEAT},q={[cn]:i.NEAREST,[Gm]:i.NEAREST_MIPMAP_NEAREST,[zo]:i.NEAREST_MIPMAP_LINEAR,[Pn]:i.LINEAR,[ml]:i.LINEAR_MIPMAP_NEAREST,[Ti]:i.LINEAR_MIPMAP_LINEAR},ne={[Ov]:i.NEVER,[Hv]:i.ALWAYS,[Fv]:i.LESS,[Qm]:i.LEQUAL,[Bv]:i.EQUAL,[Vv]:i.GEQUAL,[kv]:i.GREATER,[zv]:i.NOTEQUAL};function ce(T,b){if(b.type===fi&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===Pn||b.magFilter===ml||b.magFilter===zo||b.magFilter===Ti||b.minFilter===Pn||b.minFilter===ml||b.minFilter===zo||b.minFilter===Ti)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(T,i.TEXTURE_WRAP_S,G[b.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,G[b.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,G[b.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,q[b.magFilter]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,q[b.minFilter]),b.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,ne[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===cn||b.minFilter!==zo&&b.minFilter!==Ti||b.type===fi&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){const z=e.get("EXT_texture_filter_anisotropic");i.texParameterf(T,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function Me(T,b){let z=!1;T.__webglInit===void 0&&(T.__webglInit=!0,b.addEventListener("dispose",E));const J=b.source;let he=d.get(J);he===void 0&&(he={},d.set(J,he));const ie=V(b);if(ie!==T.__cacheKey){he[ie]===void 0&&(he[ie]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,z=!0),he[ie].usedTimes++;const Ee=he[T.__cacheKey];Ee!==void 0&&(he[T.__cacheKey].usedTimes--,Ee.usedTimes===0&&x(b)),T.__cacheKey=ie,T.__webglTexture=he[ie].texture}return z}function le(T,b,z){return Math.floor(Math.floor(T/z)/b)}function ue(T,b,z,J){const ie=T.updateRanges;if(ie.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,b.width,b.height,z,J,b.data);else{ie.sort((_e,Ie)=>_e.start-Ie.start);let Ee=0;for(let _e=1;_e<ie.length;_e++){const Ie=ie[Ee],Qe=ie[_e],$e=Ie.start+Ie.count,Le=le(Qe.start,b.width,4),ot=le(Ie.start,b.width,4);Qe.start<=$e+1&&Le===ot&&le(Qe.start+Qe.count-1,b.width,4)===Le?Ie.count=Math.max(Ie.count,Qe.start+Qe.count-Ie.start):(++Ee,ie[Ee]=Qe)}ie.length=Ee+1;const ve=i.getParameter(i.UNPACK_ROW_LENGTH),ke=i.getParameter(i.UNPACK_SKIP_PIXELS),Ne=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,b.width);for(let _e=0,Ie=ie.length;_e<Ie;_e++){const Qe=ie[_e],$e=Math.floor(Qe.start/4),Le=Math.ceil(Qe.count/4),ot=$e%b.width,j=Math.floor($e/b.width),ye=Le,Ce=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,ot),i.pixelStorei(i.UNPACK_SKIP_ROWS,j),t.texSubImage2D(i.TEXTURE_2D,0,ot,j,ye,Ce,z,J,b.data)}T.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,ve),i.pixelStorei(i.UNPACK_SKIP_PIXELS,ke),i.pixelStorei(i.UNPACK_SKIP_ROWS,Ne)}}function Y(T,b,z){let J=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(J=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(J=i.TEXTURE_3D);const he=Me(T,b),ie=b.source;t.bindTexture(J,T.__webglTexture,i.TEXTURE0+z);const Ee=n.get(ie);if(ie.version!==Ee.__version||he===!0){t.activeTexture(i.TEXTURE0+z);const ve=wt.getPrimaries(wt.workingColorSpace),ke=b.colorSpace===qi?null:wt.getPrimaries(b.colorSpace),Ne=b.colorSpace===qi||ve===ke?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ne);let _e=v(b.image,!1,r.maxTextureSize);_e=Re(b,_e);const Ie=s.convert(b.format,b.colorSpace),Qe=s.convert(b.type);let $e=y(b.internalFormat,Ie,Qe,b.colorSpace,b.isVideoTexture);ce(J,b);let Le;const ot=b.mipmaps,j=b.isVideoTexture!==!0,ye=Ee.__version===void 0||he===!0,Ce=ie.dataReady,Ve=A(b,_e);if(b.isDepthTexture)$e=_(b.format===ia,b.type),ye&&(j?t.texStorage2D(i.TEXTURE_2D,1,$e,_e.width,_e.height):t.texImage2D(i.TEXTURE_2D,0,$e,_e.width,_e.height,0,Ie,Qe,null));else if(b.isDataTexture)if(ot.length>0){j&&ye&&t.texStorage2D(i.TEXTURE_2D,Ve,$e,ot[0].width,ot[0].height);for(let xe=0,de=ot.length;xe<de;xe++)Le=ot[xe],j?Ce&&t.texSubImage2D(i.TEXTURE_2D,xe,0,0,Le.width,Le.height,Ie,Qe,Le.data):t.texImage2D(i.TEXTURE_2D,xe,$e,Le.width,Le.height,0,Ie,Qe,Le.data);b.generateMipmaps=!1}else j?(ye&&t.texStorage2D(i.TEXTURE_2D,Ve,$e,_e.width,_e.height),Ce&&ue(b,_e,Ie,Qe)):t.texImage2D(i.TEXTURE_2D,0,$e,_e.width,_e.height,0,Ie,Qe,_e.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){j&&ye&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ve,$e,ot[0].width,ot[0].height,_e.depth);for(let xe=0,de=ot.length;xe<de;xe++)if(Le=ot[xe],b.format!==Hn)if(Ie!==null)if(j){if(Ce)if(b.layerUpdates.size>0){const We=jf(Le.width,Le.height,b.format,b.type);for(const lt of b.layerUpdates){const Et=Le.data.subarray(lt*We/Le.data.BYTES_PER_ELEMENT,(lt+1)*We/Le.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,xe,0,0,lt,Le.width,Le.height,1,Ie,Et)}b.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,xe,0,0,0,Le.width,Le.height,_e.depth,Ie,Le.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,xe,$e,Le.width,Le.height,_e.depth,0,Le.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else j?Ce&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,xe,0,0,0,Le.width,Le.height,_e.depth,Ie,Qe,Le.data):t.texImage3D(i.TEXTURE_2D_ARRAY,xe,$e,Le.width,Le.height,_e.depth,0,Ie,Qe,Le.data)}else{j&&ye&&t.texStorage2D(i.TEXTURE_2D,Ve,$e,ot[0].width,ot[0].height);for(let xe=0,de=ot.length;xe<de;xe++)Le=ot[xe],b.format!==Hn?Ie!==null?j?Ce&&t.compressedTexSubImage2D(i.TEXTURE_2D,xe,0,0,Le.width,Le.height,Ie,Le.data):t.compressedTexImage2D(i.TEXTURE_2D,xe,$e,Le.width,Le.height,0,Le.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):j?Ce&&t.texSubImage2D(i.TEXTURE_2D,xe,0,0,Le.width,Le.height,Ie,Qe,Le.data):t.texImage2D(i.TEXTURE_2D,xe,$e,Le.width,Le.height,0,Ie,Qe,Le.data)}else if(b.isDataArrayTexture)if(j){if(ye&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ve,$e,_e.width,_e.height,_e.depth),Ce)if(b.layerUpdates.size>0){const xe=jf(_e.width,_e.height,b.format,b.type);for(const de of b.layerUpdates){const We=_e.data.subarray(de*xe/_e.data.BYTES_PER_ELEMENT,(de+1)*xe/_e.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,de,_e.width,_e.height,1,Ie,Qe,We)}b.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,_e.width,_e.height,_e.depth,Ie,Qe,_e.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,$e,_e.width,_e.height,_e.depth,0,Ie,Qe,_e.data);else if(b.isData3DTexture)j?(ye&&t.texStorage3D(i.TEXTURE_3D,Ve,$e,_e.width,_e.height,_e.depth),Ce&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,_e.width,_e.height,_e.depth,Ie,Qe,_e.data)):t.texImage3D(i.TEXTURE_3D,0,$e,_e.width,_e.height,_e.depth,0,Ie,Qe,_e.data);else if(b.isFramebufferTexture){if(ye)if(j)t.texStorage2D(i.TEXTURE_2D,Ve,$e,_e.width,_e.height);else{let xe=_e.width,de=_e.height;for(let We=0;We<Ve;We++)t.texImage2D(i.TEXTURE_2D,We,$e,xe,de,0,Ie,Qe,null),xe>>=1,de>>=1}}else if(ot.length>0){if(j&&ye){const xe=Be(ot[0]);t.texStorage2D(i.TEXTURE_2D,Ve,$e,xe.width,xe.height)}for(let xe=0,de=ot.length;xe<de;xe++)Le=ot[xe],j?Ce&&t.texSubImage2D(i.TEXTURE_2D,xe,0,0,Ie,Qe,Le):t.texImage2D(i.TEXTURE_2D,xe,$e,Ie,Qe,Le);b.generateMipmaps=!1}else if(j){if(ye){const xe=Be(_e);t.texStorage2D(i.TEXTURE_2D,Ve,$e,xe.width,xe.height)}Ce&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Ie,Qe,_e)}else t.texImage2D(i.TEXTURE_2D,0,$e,Ie,Qe,_e);g(b)&&p(J),Ee.__version=ie.version,b.onUpdate&&b.onUpdate(b)}T.__version=b.version}function ee(T,b,z){if(b.image.length!==6)return;const J=Me(T,b),he=b.source;t.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+z);const ie=n.get(he);if(he.version!==ie.__version||J===!0){t.activeTexture(i.TEXTURE0+z);const Ee=wt.getPrimaries(wt.workingColorSpace),ve=b.colorSpace===qi?null:wt.getPrimaries(b.colorSpace),ke=b.colorSpace===qi||Ee===ve?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ke);const Ne=b.isCompressedTexture||b.image[0].isCompressedTexture,_e=b.image[0]&&b.image[0].isDataTexture,Ie=[];for(let de=0;de<6;de++)!Ne&&!_e?Ie[de]=v(b.image[de],!0,r.maxCubemapSize):Ie[de]=_e?b.image[de].image:b.image[de],Ie[de]=Re(b,Ie[de]);const Qe=Ie[0],$e=s.convert(b.format,b.colorSpace),Le=s.convert(b.type),ot=y(b.internalFormat,$e,Le,b.colorSpace),j=b.isVideoTexture!==!0,ye=ie.__version===void 0||J===!0,Ce=he.dataReady;let Ve=A(b,Qe);ce(i.TEXTURE_CUBE_MAP,b);let xe;if(Ne){j&&ye&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ve,ot,Qe.width,Qe.height);for(let de=0;de<6;de++){xe=Ie[de].mipmaps;for(let We=0;We<xe.length;We++){const lt=xe[We];b.format!==Hn?$e!==null?j?Ce&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,We,0,0,lt.width,lt.height,$e,lt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,We,ot,lt.width,lt.height,0,lt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):j?Ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,We,0,0,lt.width,lt.height,$e,Le,lt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,We,ot,lt.width,lt.height,0,$e,Le,lt.data)}}}else{if(xe=b.mipmaps,j&&ye){xe.length>0&&Ve++;const de=Be(Ie[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ve,ot,de.width,de.height)}for(let de=0;de<6;de++)if(_e){j?Ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,Ie[de].width,Ie[de].height,$e,Le,Ie[de].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,ot,Ie[de].width,Ie[de].height,0,$e,Le,Ie[de].data);for(let We=0;We<xe.length;We++){const Et=xe[We].image[de].image;j?Ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,We+1,0,0,Et.width,Et.height,$e,Le,Et.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,We+1,ot,Et.width,Et.height,0,$e,Le,Et.data)}}else{j?Ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,$e,Le,Ie[de]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,ot,$e,Le,Ie[de]);for(let We=0;We<xe.length;We++){const lt=xe[We];j?Ce&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,We+1,0,0,$e,Le,lt.image[de]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+de,We+1,ot,$e,Le,lt.image[de])}}}g(b)&&p(i.TEXTURE_CUBE_MAP),ie.__version=he.version,b.onUpdate&&b.onUpdate(b)}T.__version=b.version}function oe(T,b,z,J,he,ie){const Ee=s.convert(z.format,z.colorSpace),ve=s.convert(z.type),ke=y(z.internalFormat,Ee,ve,z.colorSpace),Ne=n.get(b),_e=n.get(z);if(_e.__renderTarget=b,!Ne.__hasExternalTextures){const Ie=Math.max(1,b.width>>ie),Qe=Math.max(1,b.height>>ie);he===i.TEXTURE_3D||he===i.TEXTURE_2D_ARRAY?t.texImage3D(he,ie,ke,Ie,Qe,b.depth,0,Ee,ve,null):t.texImage2D(he,ie,ke,Ie,Qe,0,Ee,ve,null)}t.bindFramebuffer(i.FRAMEBUFFER,T),te(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,J,he,_e.__webglTexture,0,K(b)):(he===i.TEXTURE_2D||he>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&he<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,J,he,_e.__webglTexture,ie),t.bindFramebuffer(i.FRAMEBUFFER,null)}function fe(T,b,z){if(i.bindRenderbuffer(i.RENDERBUFFER,T),b.depthBuffer){const J=b.depthTexture,he=J&&J.isDepthTexture?J.type:null,ie=_(b.stencilBuffer,he),Ee=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ve=K(b);te(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ve,ie,b.width,b.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,ve,ie,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,ie,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ee,i.RENDERBUFFER,T)}else{const J=b.textures;for(let he=0;he<J.length;he++){const ie=J[he],Ee=s.convert(ie.format,ie.colorSpace),ve=s.convert(ie.type),ke=y(ie.internalFormat,Ee,ve,ie.colorSpace),Ne=K(b);z&&te(b)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ne,ke,b.width,b.height):te(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ne,ke,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,ke,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ge(T,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,T),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const J=n.get(b.depthTexture);J.__renderTarget=b,(!J.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),H(b.depthTexture,0);const he=J.__webglTexture,ie=K(b);if(b.depthTexture.format===$s)te(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,he,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,he,0);else if(b.depthTexture.format===ia)te(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,he,0,ie):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,he,0);else throw new Error("Unknown depthTexture format")}function Pe(T){const b=n.get(T),z=T.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==T.depthTexture){const J=T.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),J){const he=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,J.removeEventListener("dispose",he)};J.addEventListener("dispose",he),b.__depthDisposeCallback=he}b.__boundDepthTexture=J}if(T.depthTexture&&!b.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");const J=T.texture.mipmaps;J&&J.length>0?ge(b.__webglFramebuffer[0],T):ge(b.__webglFramebuffer,T)}else if(z){b.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[J]),b.__webglDepthbuffer[J]===void 0)b.__webglDepthbuffer[J]=i.createRenderbuffer(),fe(b.__webglDepthbuffer[J],T,!1);else{const he=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=b.__webglDepthbuffer[J];i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,he,i.RENDERBUFFER,ie)}}else{const J=T.texture.mipmaps;if(J&&J.length>0?t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),fe(b.__webglDepthbuffer,T,!1);else{const he=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,he,i.RENDERBUFFER,ie)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Te(T,b,z){const J=n.get(T);b!==void 0&&oe(J.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&Pe(T)}function O(T){const b=T.texture,z=n.get(T),J=n.get(b);T.addEventListener("dispose",w);const he=T.textures,ie=T.isWebGLCubeRenderTarget===!0,Ee=he.length>1;if(Ee||(J.__webglTexture===void 0&&(J.__webglTexture=i.createTexture()),J.__version=b.version,o.memory.textures++),ie){z.__webglFramebuffer=[];for(let ve=0;ve<6;ve++)if(b.mipmaps&&b.mipmaps.length>0){z.__webglFramebuffer[ve]=[];for(let ke=0;ke<b.mipmaps.length;ke++)z.__webglFramebuffer[ve][ke]=i.createFramebuffer()}else z.__webglFramebuffer[ve]=i.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){z.__webglFramebuffer=[];for(let ve=0;ve<b.mipmaps.length;ve++)z.__webglFramebuffer[ve]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(Ee)for(let ve=0,ke=he.length;ve<ke;ve++){const Ne=n.get(he[ve]);Ne.__webglTexture===void 0&&(Ne.__webglTexture=i.createTexture(),o.memory.textures++)}if(T.samples>0&&te(T)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let ve=0;ve<he.length;ve++){const ke=he[ve];z.__webglColorRenderbuffer[ve]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[ve]);const Ne=s.convert(ke.format,ke.colorSpace),_e=s.convert(ke.type),Ie=y(ke.internalFormat,Ne,_e,ke.colorSpace,T.isXRRenderTarget===!0),Qe=K(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,Qe,Ie,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ve,i.RENDERBUFFER,z.__webglColorRenderbuffer[ve])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),fe(z.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ie){t.bindTexture(i.TEXTURE_CUBE_MAP,J.__webglTexture),ce(i.TEXTURE_CUBE_MAP,b);for(let ve=0;ve<6;ve++)if(b.mipmaps&&b.mipmaps.length>0)for(let ke=0;ke<b.mipmaps.length;ke++)oe(z.__webglFramebuffer[ve][ke],T,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,ke);else oe(z.__webglFramebuffer[ve],T,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0);g(b)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ee){for(let ve=0,ke=he.length;ve<ke;ve++){const Ne=he[ve],_e=n.get(Ne);let Ie=i.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(Ie=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Ie,_e.__webglTexture),ce(Ie,Ne),oe(z.__webglFramebuffer,T,Ne,i.COLOR_ATTACHMENT0+ve,Ie,0),g(Ne)&&p(Ie)}t.unbindTexture()}else{let ve=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(ve=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ve,J.__webglTexture),ce(ve,b),b.mipmaps&&b.mipmaps.length>0)for(let ke=0;ke<b.mipmaps.length;ke++)oe(z.__webglFramebuffer[ke],T,b,i.COLOR_ATTACHMENT0,ve,ke);else oe(z.__webglFramebuffer,T,b,i.COLOR_ATTACHMENT0,ve,0);g(b)&&p(ve),t.unbindTexture()}T.depthBuffer&&Pe(T)}function B(T){const b=T.textures;for(let z=0,J=b.length;z<J;z++){const he=b[z];if(g(he)){const ie=M(T),Ee=n.get(he).__webglTexture;t.bindTexture(ie,Ee),p(ie),t.unbindTexture()}}}const X=[],W=[];function U(T){if(T.samples>0){if(te(T)===!1){const b=T.textures,z=T.width,J=T.height;let he=i.COLOR_BUFFER_BIT;const ie=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ee=n.get(T),ve=b.length>1;if(ve)for(let Ne=0;Ne<b.length;Ne++)t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ne,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ne,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer);const ke=T.texture.mipmaps;ke&&ke.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let Ne=0;Ne<b.length;Ne++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(he|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(he|=i.STENCIL_BUFFER_BIT)),ve){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[Ne]);const _e=n.get(b[Ne]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,_e,0)}i.blitFramebuffer(0,0,z,J,0,0,z,J,he,i.NEAREST),l===!0&&(X.length=0,W.length=0,X.push(i.COLOR_ATTACHMENT0+Ne),T.depthBuffer&&T.resolveDepthBuffer===!1&&(X.push(ie),W.push(ie),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,W)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,X))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ve)for(let Ne=0;Ne<b.length;Ne++){t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ne,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[Ne]);const _e=n.get(b[Ne]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ne,i.TEXTURE_2D,_e,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const b=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function K(T){return Math.min(r.maxSamples,T.samples)}function te(T){const b=n.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function se(T){const b=o.render.frame;u.get(T)!==b&&(u.set(T,b),T.update())}function Re(T,b){const z=T.colorSpace,J=T.format,he=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||z!==In&&z!==qi&&(wt.getTransfer(z)===Vt?(J!==Hn||he!==mi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),b}function Be(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=F,this.resetTextureUnits=N,this.setTexture2D=H,this.setTexture2DArray=L,this.setTexture3D=k,this.setTextureCube=D,this.rebindTextures=Te,this.setupRenderTarget=O,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=U,this.setupDepthRenderbuffer=Pe,this.setupFrameBufferTexture=oe,this.useMultisampledRTT=te}function Rw(i,e){function t(n,r=qi){let s;const o=wt.getTransfer(r);if(n===mi)return i.UNSIGNED_BYTE;if(n===sd)return i.UNSIGNED_SHORT_4_4_4_4;if(n===od)return i.UNSIGNED_SHORT_5_5_5_1;if(n===qm)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===$m)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Wm)return i.BYTE;if(n===Xm)return i.SHORT;if(n===ta)return i.UNSIGNED_SHORT;if(n===rd)return i.INT;if(n===Ar)return i.UNSIGNED_INT;if(n===fi)return i.FLOAT;if(n===lo)return i.HALF_FLOAT;if(n===jm)return i.ALPHA;if(n===Ym)return i.RGB;if(n===Hn)return i.RGBA;if(n===$s)return i.DEPTH_COMPONENT;if(n===ia)return i.DEPTH_STENCIL;if(n===ad)return i.RED;if(n===ld)return i.RED_INTEGER;if(n===Zm)return i.RG;if(n===cd)return i.RG_INTEGER;if(n===ud)return i.RGBA_INTEGER;if(n===gl||n===vl||n===_l||n===xl)if(o===Vt)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===gl)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===vl)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===_l)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===xl)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===gl)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===vl)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===_l)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===xl)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Qu||n===eh||n===th||n===nh)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===Qu)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===eh)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===th)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===nh)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ih||n===rh||n===sh)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===ih||n===rh)return o===Vt?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===sh)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===oh||n===ah||n===lh||n===ch||n===uh||n===hh||n===dh||n===fh||n===ph||n===mh||n===gh||n===vh||n===_h||n===xh)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===oh)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ah)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===lh)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ch)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===uh)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===hh)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===dh)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===fh)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ph)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===mh)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===gh)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===vh)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===_h)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===xh)return o===Vt?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===yh||n===Mh||n===Sh)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===yh)return o===Vt?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Mh)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Sh)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===wh||n===bh||n===Th||n===Eh)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===wh)return s.COMPRESSED_RED_RGTC1_EXT;if(n===bh)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Th)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Eh)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===na?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const Cw=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Pw=`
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

}`;class Iw{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new fg(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new si({vertexShader:Cw,fragmentShader:Pw,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new De(new ni(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Lw extends es{constructor(e,t){super();const n=this;let r=null,s=1,o=null,a="local-floor",l=1,c=null,u=null,h=null,d=null,f=null,m=null;const v=typeof XRWebGLBinding<"u",g=new Iw,p={},M=t.getContextAttributes();let y=null,_=null;const A=[],E=[],w=new me;let P=null;const x=new Cn;x.viewport=new Nt;const S=new Cn;S.viewport=new Nt;const R=[x,S],N=new kx;let F=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let ee=A[Y];return ee===void 0&&(ee=new Gc,A[Y]=ee),ee.getTargetRaySpace()},this.getControllerGrip=function(Y){let ee=A[Y];return ee===void 0&&(ee=new Gc,A[Y]=ee),ee.getGripSpace()},this.getHand=function(Y){let ee=A[Y];return ee===void 0&&(ee=new Gc,A[Y]=ee),ee.getHandSpace()};function H(Y){const ee=E.indexOf(Y.inputSource);if(ee===-1)return;const oe=A[ee];oe!==void 0&&(oe.update(Y.inputSource,Y.frame,c||o),oe.dispatchEvent({type:Y.type,data:Y.inputSource}))}function L(){r.removeEventListener("select",H),r.removeEventListener("selectstart",H),r.removeEventListener("selectend",H),r.removeEventListener("squeeze",H),r.removeEventListener("squeezestart",H),r.removeEventListener("squeezeend",H),r.removeEventListener("end",L),r.removeEventListener("inputsourceschange",k);for(let Y=0;Y<A.length;Y++){const ee=E[Y];ee!==null&&(E[Y]=null,A[Y].disconnect(ee))}F=null,V=null,g.reset();for(const Y in p)delete p[Y];e.setRenderTarget(y),f=null,d=null,h=null,r=null,_=null,ue.stop(),n.isPresenting=!1,e.setPixelRatio(P),e.setSize(w.width,w.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){s=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&v&&(h=new XRWebGLBinding(r,t)),h},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(Y){if(r=Y,r!==null){if(y=e.getRenderTarget(),r.addEventListener("select",H),r.addEventListener("selectstart",H),r.addEventListener("selectend",H),r.addEventListener("squeeze",H),r.addEventListener("squeezestart",H),r.addEventListener("squeezeend",H),r.addEventListener("end",L),r.addEventListener("inputsourceschange",k),M.xrCompatible!==!0&&await t.makeXRCompatible(),P=e.getPixelRatio(),e.getSize(w),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let oe=null,fe=null,ge=null;M.depth&&(ge=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,oe=M.stencil?ia:$s,fe=M.stencil?na:Ar);const Pe={colorFormat:t.RGBA8,depthFormat:ge,scaleFactor:s};h=this.getBinding(),d=h.createProjectionLayer(Pe),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),_=new Ri(d.textureWidth,d.textureHeight,{format:Hn,type:mi,depthTexture:new _d(d.textureWidth,d.textureHeight,fe,void 0,void 0,void 0,void 0,void 0,void 0,oe),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const oe={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(r,t,oe),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new Ri(f.framebufferWidth,f.framebufferHeight,{format:Hn,type:mi,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await r.requestReferenceSpace(a),ue.setContext(r),ue.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function k(Y){for(let ee=0;ee<Y.removed.length;ee++){const oe=Y.removed[ee],fe=E.indexOf(oe);fe>=0&&(E[fe]=null,A[fe].disconnect(oe))}for(let ee=0;ee<Y.added.length;ee++){const oe=Y.added[ee];let fe=E.indexOf(oe);if(fe===-1){for(let Pe=0;Pe<A.length;Pe++)if(Pe>=E.length){E.push(oe),fe=Pe;break}else if(E[Pe]===null){E[Pe]=oe,fe=Pe;break}if(fe===-1)break}const ge=A[fe];ge&&ge.connect(oe)}}const D=new C,G=new C;function q(Y,ee,oe){D.setFromMatrixPosition(ee.matrixWorld),G.setFromMatrixPosition(oe.matrixWorld);const fe=D.distanceTo(G),ge=ee.projectionMatrix.elements,Pe=oe.projectionMatrix.elements,Te=ge[14]/(ge[10]-1),O=ge[14]/(ge[10]+1),B=(ge[9]+1)/ge[5],X=(ge[9]-1)/ge[5],W=(ge[8]-1)/ge[0],U=(Pe[8]+1)/Pe[0],K=Te*W,te=Te*U,se=fe/(-W+U),Re=se*-W;if(ee.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(Re),Y.translateZ(se),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),ge[10]===-1)Y.projectionMatrix.copy(ee.projectionMatrix),Y.projectionMatrixInverse.copy(ee.projectionMatrixInverse);else{const Be=Te+se,T=O+se,b=K-Re,z=te+(fe-Re),J=B*O/T*Be,he=X*O/T*Be;Y.projectionMatrix.makePerspective(b,z,J,he,Be,T),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function ne(Y,ee){ee===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(ee.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(r===null)return;let ee=Y.near,oe=Y.far;g.texture!==null&&(g.depthNear>0&&(ee=g.depthNear),g.depthFar>0&&(oe=g.depthFar)),N.near=S.near=x.near=ee,N.far=S.far=x.far=oe,(F!==N.near||V!==N.far)&&(r.updateRenderState({depthNear:N.near,depthFar:N.far}),F=N.near,V=N.far),N.layers.mask=Y.layers.mask|6,x.layers.mask=N.layers.mask&3,S.layers.mask=N.layers.mask&5;const fe=Y.parent,ge=N.cameras;ne(N,fe);for(let Pe=0;Pe<ge.length;Pe++)ne(ge[Pe],fe);ge.length===2?q(N,x,S):N.projectionMatrix.copy(x.projectionMatrix),ce(Y,N,fe)};function ce(Y,ee,oe){oe===null?Y.matrix.copy(ee.matrixWorld):(Y.matrix.copy(oe.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(ee.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(ee.projectionMatrix),Y.projectionMatrixInverse.copy(ee.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=js*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(N)},this.getCameraTexture=function(Y){return p[Y]};let Me=null;function le(Y,ee){if(u=ee.getViewerPose(c||o),m=ee,u!==null){const oe=u.views;f!==null&&(e.setRenderTargetFramebuffer(_,f.framebuffer),e.setRenderTarget(_));let fe=!1;oe.length!==N.cameras.length&&(N.cameras.length=0,fe=!0);for(let O=0;O<oe.length;O++){const B=oe[O];let X=null;if(f!==null)X=f.getViewport(B);else{const U=h.getViewSubImage(d,B);X=U.viewport,O===0&&(e.setRenderTargetTextures(_,U.colorTexture,U.depthStencilTexture),e.setRenderTarget(_))}let W=R[O];W===void 0&&(W=new Cn,W.layers.enable(O),W.viewport=new Nt,R[O]=W),W.matrix.fromArray(B.transform.matrix),W.matrix.decompose(W.position,W.quaternion,W.scale),W.projectionMatrix.fromArray(B.projectionMatrix),W.projectionMatrixInverse.copy(W.projectionMatrix).invert(),W.viewport.set(X.x,X.y,X.width,X.height),O===0&&(N.matrix.copy(W.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),fe===!0&&N.cameras.push(W)}const ge=r.enabledFeatures;if(ge&&ge.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&v){h=n.getBinding();const O=h.getDepthInformation(oe[0]);O&&O.isValid&&O.texture&&g.init(O,r.renderState)}if(ge&&ge.includes("camera-access")&&v){e.state.unbindTexture(),h=n.getBinding();for(let O=0;O<oe.length;O++){const B=oe[O].camera;if(B){let X=p[B];X||(X=new fg,p[B]=X);const W=h.getCameraImage(B);X.sourceTexture=W}}}}for(let oe=0;oe<A.length;oe++){const fe=E[oe],ge=A[oe];fe!==null&&ge!==void 0&&ge.update(fe,ee,c||o)}Me&&Me(Y,ee),ee.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ee}),m=null}const ue=new Cg;ue.setAnimationLoop(le),this.setAnimationLoop=function(Y){Me=Y},this.dispose=function(){}}}const Fr=new vn,Dw=new Ye;function Nw(i,e){function t(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,sg(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function r(g,p,M,y,_){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(g,p):p.isMeshToonMaterial?(s(g,p),h(g,p)):p.isMeshPhongMaterial?(s(g,p),u(g,p)):p.isMeshStandardMaterial?(s(g,p),d(g,p),p.isMeshPhysicalMaterial&&f(g,p,_)):p.isMeshMatcapMaterial?(s(g,p),m(g,p)):p.isMeshDepthMaterial?s(g,p):p.isMeshDistanceMaterial?(s(g,p),v(g,p)):p.isMeshNormalMaterial?s(g,p):p.isLineBasicMaterial?(o(g,p),p.isLineDashedMaterial&&a(g,p)):p.isPointsMaterial?l(g,p,M,y):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,t(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===yn&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,t(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===yn&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,t(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,t(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);const M=e.get(p),y=M.envMap,_=M.envMapRotation;y&&(g.envMap.value=y,Fr.copy(_),Fr.x*=-1,Fr.y*=-1,Fr.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Fr.y*=-1,Fr.z*=-1),g.envMapRotation.value.setFromMatrix4(Dw.makeRotationFromEuler(Fr)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,g.aoMapTransform))}function o(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform))}function a(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,M,y){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*M,g.scale.value=y*.5,p.map&&(g.map.value=p.map,t(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function u(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function h(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,M){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===yn&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function v(g,p){const M=e.get(p).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function Uw(i,e,t,n){let r={},s={},o=[];const a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,y){const _=y.program;n.uniformBlockBinding(M,_)}function c(M,y){let _=r[M.id];_===void 0&&(m(M),_=u(M),r[M.id]=_,M.addEventListener("dispose",g));const A=y.program;n.updateUBOMapping(M,A);const E=e.render.frame;s[M.id]!==E&&(d(M),s[M.id]=E)}function u(M){const y=h();M.__bindingPointIndex=y;const _=i.createBuffer(),A=M.__size,E=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,A,E),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,_),_}function h(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(M){const y=r[M.id],_=M.uniforms,A=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let E=0,w=_.length;E<w;E++){const P=Array.isArray(_[E])?_[E]:[_[E]];for(let x=0,S=P.length;x<S;x++){const R=P[x];if(f(R,E,x,A)===!0){const N=R.__offset,F=Array.isArray(R.value)?R.value:[R.value];let V=0;for(let H=0;H<F.length;H++){const L=F[H],k=v(L);typeof L=="number"||typeof L=="boolean"?(R.__data[0]=L,i.bufferSubData(i.UNIFORM_BUFFER,N+V,R.__data)):L.isMatrix3?(R.__data[0]=L.elements[0],R.__data[1]=L.elements[1],R.__data[2]=L.elements[2],R.__data[3]=0,R.__data[4]=L.elements[3],R.__data[5]=L.elements[4],R.__data[6]=L.elements[5],R.__data[7]=0,R.__data[8]=L.elements[6],R.__data[9]=L.elements[7],R.__data[10]=L.elements[8],R.__data[11]=0):(L.toArray(R.__data,V),V+=k.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,R.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(M,y,_,A){const E=M.value,w=y+"_"+_;if(A[w]===void 0)return typeof E=="number"||typeof E=="boolean"?A[w]=E:A[w]=E.clone(),!0;{const P=A[w];if(typeof E=="number"||typeof E=="boolean"){if(P!==E)return A[w]=E,!0}else if(P.equals(E)===!1)return P.copy(E),!0}return!1}function m(M){const y=M.uniforms;let _=0;const A=16;for(let w=0,P=y.length;w<P;w++){const x=Array.isArray(y[w])?y[w]:[y[w]];for(let S=0,R=x.length;S<R;S++){const N=x[S],F=Array.isArray(N.value)?N.value:[N.value];for(let V=0,H=F.length;V<H;V++){const L=F[V],k=v(L),D=_%A,G=D%k.boundary,q=D+G;_+=G,q!==0&&A-q<k.storage&&(_+=A-q),N.__data=new Float32Array(k.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=_,_+=k.storage}}}const E=_%A;return E>0&&(_+=A-E),M.__size=_,M.__cache={},this}function v(M){const y={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(y.boundary=4,y.storage=4):M.isVector2?(y.boundary=8,y.storage=8):M.isVector3||M.isColor?(y.boundary=16,y.storage=12):M.isVector4?(y.boundary=16,y.storage=16):M.isMatrix3?(y.boundary=48,y.storage=48):M.isMatrix4?(y.boundary=64,y.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),y}function g(M){const y=M.target;y.removeEventListener("dispose",g);const _=o.indexOf(y.__bindingPointIndex);o.splice(_,1),i.deleteBuffer(r[y.id]),delete r[y.id],delete s[y.id]}function p(){for(const M in r)i.deleteBuffer(r[M]);o=[],r={},s={}}return{bind:l,update:c,dispose:p}}class Ow{constructor(e={}){const{canvas:t=s_(),context:n=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;const m=new Uint32Array(4),v=new Int32Array(4);let g=null,p=null;const M=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ki,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const _=this;let A=!1;this._outputColorSpace=en;let E=0,w=0,P=null,x=-1,S=null;const R=new Nt,N=new Nt;let F=null;const V=new Oe(0);let H=0,L=t.width,k=t.height,D=1,G=null,q=null;const ne=new Nt(0,0,L,k),ce=new Nt(0,0,L,k);let Me=!1;const le=new vd;let ue=!1,Y=!1;const ee=new Ye,oe=new C,fe=new Nt,ge={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Pe=!1;function Te(){return P===null?D:1}let O=n;function B(I,Z){return t.getContext(I,Z)}try{const I={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Kr}`),t.addEventListener("webglcontextlost",Ce,!1),t.addEventListener("webglcontextrestored",Ve,!1),t.addEventListener("webglcontextcreationerror",xe,!1),O===null){const Z="webgl2";if(O=B(Z,I),O===null)throw B(Z)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(I){throw console.error("THREE.WebGLRenderer: "+I.message),I}let X,W,U,K,te,se,Re,Be,T,b,z,J,he,ie,Ee,ve,ke,Ne,_e,Ie,Qe,$e,Le,ot;function j(){X=new qS(O),X.init(),$e=new Rw(O,X),W=new kS(O,X,e,$e),U=new Ew(O,X),W.reversedDepthBuffer&&d&&U.buffers.depth.setReversed(!0),K=new YS(O),te=new fw,se=new Aw(O,X,U,te,W,$e,K),Re=new VS(_),Be=new XS(_),T=new ty(O),Le=new FS(O,T),b=new $S(O,T,K,Le),z=new KS(O,b,T,K),_e=new ZS(O,W,se),ve=new zS(te),J=new dw(_,Re,Be,X,W,Le,ve),he=new Nw(_,te),ie=new mw,Ee=new Mw(X),Ne=new OS(_,Re,Be,U,z,f,l),ke=new bw(_,z,W),ot=new Uw(O,K,W,U),Ie=new BS(O,X,K),Qe=new jS(O,X,K),K.programs=J.programs,_.capabilities=W,_.extensions=X,_.properties=te,_.renderLists=ie,_.shadowMap=ke,_.state=U,_.info=K}j();const ye=new Lw(_,O);this.xr=ye,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){const I=X.get("WEBGL_lose_context");I&&I.loseContext()},this.forceContextRestore=function(){const I=X.get("WEBGL_lose_context");I&&I.restoreContext()},this.getPixelRatio=function(){return D},this.setPixelRatio=function(I){I!==void 0&&(D=I,this.setSize(L,k,!1))},this.getSize=function(I){return I.set(L,k)},this.setSize=function(I,Z,re=!0){if(ye.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}L=I,k=Z,t.width=Math.floor(I*D),t.height=Math.floor(Z*D),re===!0&&(t.style.width=I+"px",t.style.height=Z+"px"),this.setViewport(0,0,I,Z)},this.getDrawingBufferSize=function(I){return I.set(L*D,k*D).floor()},this.setDrawingBufferSize=function(I,Z,re){L=I,k=Z,D=re,t.width=Math.floor(I*re),t.height=Math.floor(Z*re),this.setViewport(0,0,I,Z)},this.getCurrentViewport=function(I){return I.copy(R)},this.getViewport=function(I){return I.copy(ne)},this.setViewport=function(I,Z,re,ae){I.isVector4?ne.set(I.x,I.y,I.z,I.w):ne.set(I,Z,re,ae),U.viewport(R.copy(ne).multiplyScalar(D).round())},this.getScissor=function(I){return I.copy(ce)},this.setScissor=function(I,Z,re,ae){I.isVector4?ce.set(I.x,I.y,I.z,I.w):ce.set(I,Z,re,ae),U.scissor(N.copy(ce).multiplyScalar(D).round())},this.getScissorTest=function(){return Me},this.setScissorTest=function(I){U.setScissorTest(Me=I)},this.setOpaqueSort=function(I){G=I},this.setTransparentSort=function(I){q=I},this.getClearColor=function(I){return I.copy(Ne.getClearColor())},this.setClearColor=function(){Ne.setClearColor(...arguments)},this.getClearAlpha=function(){return Ne.getClearAlpha()},this.setClearAlpha=function(){Ne.setClearAlpha(...arguments)},this.clear=function(I=!0,Z=!0,re=!0){let ae=0;if(I){let Q=!1;if(P!==null){const Ae=P.texture.format;Q=Ae===ud||Ae===cd||Ae===ld}if(Q){const Ae=P.texture.type,ze=Ae===mi||Ae===Ar||Ae===ta||Ae===na||Ae===sd||Ae===od,je=Ne.getClearColor(),Xe=Ne.getClearAlpha(),at=je.r,dt=je.g,nt=je.b;ze?(m[0]=at,m[1]=dt,m[2]=nt,m[3]=Xe,O.clearBufferuiv(O.COLOR,0,m)):(v[0]=at,v[1]=dt,v[2]=nt,v[3]=Xe,O.clearBufferiv(O.COLOR,0,v))}else ae|=O.COLOR_BUFFER_BIT}Z&&(ae|=O.DEPTH_BUFFER_BIT),re&&(ae|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O.clear(ae)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Ce,!1),t.removeEventListener("webglcontextrestored",Ve,!1),t.removeEventListener("webglcontextcreationerror",xe,!1),Ne.dispose(),ie.dispose(),Ee.dispose(),te.dispose(),Re.dispose(),Be.dispose(),z.dispose(),Le.dispose(),ot.dispose(),J.dispose(),ye.dispose(),ye.removeEventListener("sessionstart",be),ye.removeEventListener("sessionend",we),Se.stop()};function Ce(I){I.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function Ve(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;const I=K.autoReset,Z=ke.enabled,re=ke.autoUpdate,ae=ke.needsUpdate,Q=ke.type;j(),K.autoReset=I,ke.enabled=Z,ke.autoUpdate=re,ke.needsUpdate=ae,ke.type=Q}function xe(I){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",I.statusMessage)}function de(I){const Z=I.target;Z.removeEventListener("dispose",de),We(Z)}function We(I){lt(I),te.remove(I)}function lt(I){const Z=te.get(I).programs;Z!==void 0&&(Z.forEach(function(re){J.releaseProgram(re)}),I.isShaderMaterial&&J.releaseShaderCache(I))}this.renderBufferDirect=function(I,Z,re,ae,Q,Ae){Z===null&&(Z=ge);const ze=Q.isMesh&&Q.matrixWorld.determinant()<0,je=Ui(I,Z,re,ae,Q);U.setMaterial(ae,ze);let Xe=re.index,at=1;if(ae.wireframe===!0){if(Xe=b.getWireframeAttribute(re),Xe===void 0)return;at=2}const dt=re.drawRange,nt=re.attributes.position;let yt=dt.start*at,zt=(dt.start+dt.count)*at;Ae!==null&&(yt=Math.max(yt,Ae.start*at),zt=Math.min(zt,(Ae.start+Ae.count)*at)),Xe!==null?(yt=Math.max(yt,0),zt=Math.min(zt,Xe.count)):nt!=null&&(yt=Math.max(yt,0),zt=Math.min(zt,nt.count));const Qt=zt-yt;if(Qt<0||Qt===1/0)return;Le.setup(Q,ae,je,re,Xe);let Xt,Gt=Ie;if(Xe!==null&&(Xt=T.get(Xe),Gt=Qe,Gt.setIndex(Xt)),Q.isMesh)ae.wireframe===!0?(U.setLineWidth(ae.wireframeLinewidth*Te()),Gt.setMode(O.LINES)):Gt.setMode(O.TRIANGLES);else if(Q.isLine){let rt=ae.linewidth;rt===void 0&&(rt=1),U.setLineWidth(rt*Te()),Q.isLineSegments?Gt.setMode(O.LINES):Q.isLineLoop?Gt.setMode(O.LINE_LOOP):Gt.setMode(O.LINE_STRIP)}else Q.isPoints?Gt.setMode(O.POINTS):Q.isSprite&&Gt.setMode(O.TRIANGLES);if(Q.isBatchedMesh)if(Q._multiDrawInstances!==null)aa("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Gt.renderMultiDrawInstances(Q._multiDrawStarts,Q._multiDrawCounts,Q._multiDrawCount,Q._multiDrawInstances);else if(X.get("WEBGL_multi_draw"))Gt.renderMultiDraw(Q._multiDrawStarts,Q._multiDrawCounts,Q._multiDrawCount);else{const rt=Q._multiDrawStarts,jt=Q._multiDrawCounts,Pt=Q._multiDrawCount,Fn=Xe?T.get(Xe).bytesPerElement:1,ns=te.get(ae).currentProgram.getUniforms();for(let Bn=0;Bn<Pt;Bn++)ns.setValue(O,"_gl_DrawID",Bn),Gt.render(rt[Bn]/Fn,jt[Bn])}else if(Q.isInstancedMesh)Gt.renderInstances(yt,Qt,Q.count);else if(re.isInstancedBufferGeometry){const rt=re._maxInstanceCount!==void 0?re._maxInstanceCount:1/0,jt=Math.min(re.instanceCount,rt);Gt.renderInstances(yt,Qt,jt)}else Gt.render(yt,Qt)};function Et(I,Z,re){I.transparent===!0&&I.side===vt&&I.forceSinglePass===!1?(I.side=yn,I.needsUpdate=!0,At(I,Z,re),I.side=pi,I.needsUpdate=!0,At(I,Z,re),I.side=vt):At(I,Z,re)}this.compile=function(I,Z,re=null){re===null&&(re=I),p=Ee.get(re),p.init(Z),y.push(p),re.traverseVisible(function(Q){Q.isLight&&Q.layers.test(Z.layers)&&(p.pushLight(Q),Q.castShadow&&p.pushShadow(Q))}),I!==re&&I.traverseVisible(function(Q){Q.isLight&&Q.layers.test(Z.layers)&&(p.pushLight(Q),Q.castShadow&&p.pushShadow(Q))}),p.setupLights();const ae=new Set;return I.traverse(function(Q){if(!(Q.isMesh||Q.isPoints||Q.isLine||Q.isSprite))return;const Ae=Q.material;if(Ae)if(Array.isArray(Ae))for(let ze=0;ze<Ae.length;ze++){const je=Ae[ze];Et(je,re,Q),ae.add(je)}else Et(Ae,re,Q),ae.add(Ae)}),p=y.pop(),ae},this.compileAsync=function(I,Z,re=null){const ae=this.compile(I,Z,re);return new Promise(Q=>{function Ae(){if(ae.forEach(function(ze){te.get(ze).currentProgram.isReady()&&ae.delete(ze)}),ae.size===0){Q(I);return}setTimeout(Ae,10)}X.get("KHR_parallel_shader_compile")!==null?Ae():setTimeout(Ae,10)})};let $=null;function pe(I){$&&$(I)}function be(){Se.stop()}function we(){Se.start()}const Se=new Cg;Se.setAnimationLoop(pe),typeof self<"u"&&Se.setContext(self),this.setAnimationLoop=function(I){$=I,ye.setAnimationLoop(I),I===null?Se.stop():Se.start()},ye.addEventListener("sessionstart",be),ye.addEventListener("sessionend",we),this.render=function(I,Z){if(Z!==void 0&&Z.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),Z.parent===null&&Z.matrixWorldAutoUpdate===!0&&Z.updateMatrixWorld(),ye.enabled===!0&&ye.isPresenting===!0&&(ye.cameraAutoUpdate===!0&&ye.updateCamera(Z),Z=ye.getCamera()),I.isScene===!0&&I.onBeforeRender(_,I,Z,P),p=Ee.get(I,y.length),p.init(Z),y.push(p),ee.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),le.setFromProjectionMatrix(ee,Ei,Z.reversedDepth),Y=this.localClippingEnabled,ue=ve.init(this.clippingPlanes,Y),g=ie.get(I,M.length),g.init(),M.push(g),ye.enabled===!0&&ye.isPresenting===!0){const Ae=_.xr.getDepthSensingMesh();Ae!==null&&Ze(Ae,Z,-1/0,_.sortObjects)}Ze(I,Z,0,_.sortObjects),g.finish(),_.sortObjects===!0&&g.sort(G,q),Pe=ye.enabled===!1||ye.isPresenting===!1||ye.hasDepthSensing()===!1,Pe&&Ne.addToRenderList(g,I),this.info.render.frame++,ue===!0&&ve.beginShadows();const re=p.state.shadowsArray;ke.render(re,I,Z),ue===!0&&ve.endShadows(),this.info.autoReset===!0&&this.info.reset();const ae=g.opaque,Q=g.transmissive;if(p.setupLights(),Z.isArrayCamera){const Ae=Z.cameras;if(Q.length>0)for(let ze=0,je=Ae.length;ze<je;ze++){const Xe=Ae[ze];Ge(ae,Q,I,Xe)}Pe&&Ne.render(I);for(let ze=0,je=Ae.length;ze<je;ze++){const Xe=Ae[ze];tt(g,I,Xe,Xe.viewport)}}else Q.length>0&&Ge(ae,Q,I,Z),Pe&&Ne.render(I),tt(g,I,Z);P!==null&&w===0&&(se.updateMultisampleRenderTarget(P),se.updateRenderTargetMipmap(P)),I.isScene===!0&&I.onAfterRender(_,I,Z),Le.resetDefaultState(),x=-1,S=null,y.pop(),y.length>0?(p=y[y.length-1],ue===!0&&ve.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,M.pop(),M.length>0?g=M[M.length-1]:g=null};function Ze(I,Z,re,ae){if(I.visible===!1)return;if(I.layers.test(Z.layers)){if(I.isGroup)re=I.renderOrder;else if(I.isLOD)I.autoUpdate===!0&&I.update(Z);else if(I.isLight)p.pushLight(I),I.castShadow&&p.pushShadow(I);else if(I.isSprite){if(!I.frustumCulled||le.intersectsSprite(I)){ae&&fe.setFromMatrixPosition(I.matrixWorld).applyMatrix4(ee);const ze=z.update(I),je=I.material;je.visible&&g.push(I,ze,je,re,fe.z,null)}}else if((I.isMesh||I.isLine||I.isPoints)&&(!I.frustumCulled||le.intersectsObject(I))){const ze=z.update(I),je=I.material;if(ae&&(I.boundingSphere!==void 0?(I.boundingSphere===null&&I.computeBoundingSphere(),fe.copy(I.boundingSphere.center)):(ze.boundingSphere===null&&ze.computeBoundingSphere(),fe.copy(ze.boundingSphere.center)),fe.applyMatrix4(I.matrixWorld).applyMatrix4(ee)),Array.isArray(je)){const Xe=ze.groups;for(let at=0,dt=Xe.length;at<dt;at++){const nt=Xe[at],yt=je[nt.materialIndex];yt&&yt.visible&&g.push(I,ze,yt,re,fe.z,nt)}}else je.visible&&g.push(I,ze,je,re,fe.z,null)}}const Ae=I.children;for(let ze=0,je=Ae.length;ze<je;ze++)Ze(Ae[ze],Z,re,ae)}function tt(I,Z,re,ae){const Q=I.opaque,Ae=I.transmissive,ze=I.transparent;p.setupLightsView(re),ue===!0&&ve.setGlobalState(_.clippingPlanes,re),ae&&U.viewport(R.copy(ae)),Q.length>0&&ht(Q,Z,re),Ae.length>0&&ht(Ae,Z,re),ze.length>0&&ht(ze,Z,re),U.buffers.depth.setTest(!0),U.buffers.depth.setMask(!0),U.buffers.color.setMask(!0),U.setPolygonOffset(!1)}function Ge(I,Z,re,ae){if((re.isScene===!0?re.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[ae.id]===void 0&&(p.state.transmissionRenderTarget[ae.id]=new Ri(1,1,{generateMipmaps:!0,type:X.has("EXT_color_buffer_half_float")||X.has("EXT_color_buffer_float")?lo:mi,minFilter:Ti,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:wt.workingColorSpace}));const Ae=p.state.transmissionRenderTarget[ae.id],ze=ae.viewport||R;Ae.setSize(ze.z*_.transmissionResolutionScale,ze.w*_.transmissionResolutionScale);const je=_.getRenderTarget(),Xe=_.getActiveCubeFace(),at=_.getActiveMipmapLevel();_.setRenderTarget(Ae),_.getClearColor(V),H=_.getClearAlpha(),H<1&&_.setClearColor(16777215,.5),_.clear(),Pe&&Ne.render(re);const dt=_.toneMapping;_.toneMapping=Ki;const nt=ae.viewport;if(ae.viewport!==void 0&&(ae.viewport=void 0),p.setupLightsView(ae),ue===!0&&ve.setGlobalState(_.clippingPlanes,ae),ht(I,re,ae),se.updateMultisampleRenderTarget(Ae),se.updateRenderTargetMipmap(Ae),X.has("WEBGL_multisampled_render_to_texture")===!1){let yt=!1;for(let zt=0,Qt=Z.length;zt<Qt;zt++){const Xt=Z[zt],Gt=Xt.object,rt=Xt.geometry,jt=Xt.material,Pt=Xt.group;if(jt.side===vt&&Gt.layers.test(ae.layers)){const Fn=jt.side;jt.side=yn,jt.needsUpdate=!0,St(Gt,re,ae,rt,jt,Pt),jt.side=Fn,jt.needsUpdate=!0,yt=!0}}yt===!0&&(se.updateMultisampleRenderTarget(Ae),se.updateRenderTargetMipmap(Ae))}_.setRenderTarget(je,Xe,at),_.setClearColor(V,H),nt!==void 0&&(ae.viewport=nt),_.toneMapping=dt}function ht(I,Z,re){const ae=Z.isScene===!0?Z.overrideMaterial:null;for(let Q=0,Ae=I.length;Q<Ae;Q++){const ze=I[Q],je=ze.object,Xe=ze.geometry,at=ze.group;let dt=ze.material;dt.allowOverride===!0&&ae!==null&&(dt=ae),je.layers.test(re.layers)&&St(je,Z,re,Xe,dt,at)}}function St(I,Z,re,ae,Q,Ae){I.onBeforeRender(_,Z,re,ae,Q,Ae),I.modelViewMatrix.multiplyMatrices(re.matrixWorldInverse,I.matrixWorld),I.normalMatrix.getNormalMatrix(I.modelViewMatrix),Q.onBeforeRender(_,Z,re,ae,I,Ae),Q.transparent===!0&&Q.side===vt&&Q.forceSinglePass===!1?(Q.side=yn,Q.needsUpdate=!0,_.renderBufferDirect(re,Z,ae,Q,I,Ae),Q.side=pi,Q.needsUpdate=!0,_.renderBufferDirect(re,Z,ae,Q,I,Ae),Q.side=vt):_.renderBufferDirect(re,Z,ae,Q,I,Ae),I.onAfterRender(_,Z,re,ae,Q,Ae)}function At(I,Z,re){Z.isScene!==!0&&(Z=ge);const ae=te.get(I),Q=p.state.lights,Ae=p.state.shadowsArray,ze=Q.state.version,je=J.getParameters(I,Q.state,Ae,Z,re),Xe=J.getProgramCacheKey(je);let at=ae.programs;ae.environment=I.isMeshStandardMaterial?Z.environment:null,ae.fog=Z.fog,ae.envMap=(I.isMeshStandardMaterial?Be:Re).get(I.envMap||ae.environment),ae.envMapRotation=ae.environment!==null&&I.envMap===null?Z.environmentRotation:I.envMapRotation,at===void 0&&(I.addEventListener("dispose",de),at=new Map,ae.programs=at);let dt=at.get(Xe);if(dt!==void 0){if(ae.currentProgram===dt&&ae.lightsStateVersion===ze)return ai(I,je),dt}else je.uniforms=J.getUniforms(I),I.onBeforeCompile(je,_),dt=J.acquireProgram(je,Xe),at.set(Xe,dt),ae.uniforms=je.uniforms;const nt=ae.uniforms;return(!I.isShaderMaterial&&!I.isRawShaderMaterial||I.clipping===!0)&&(nt.clippingPlanes=ve.uniform),ai(I,je),ae.needsLights=rr(I),ae.lightsStateVersion=ze,ae.needsLights&&(nt.ambientLightColor.value=Q.state.ambient,nt.lightProbe.value=Q.state.probe,nt.directionalLights.value=Q.state.directional,nt.directionalLightShadows.value=Q.state.directionalShadow,nt.spotLights.value=Q.state.spot,nt.spotLightShadows.value=Q.state.spotShadow,nt.rectAreaLights.value=Q.state.rectArea,nt.ltc_1.value=Q.state.rectAreaLTC1,nt.ltc_2.value=Q.state.rectAreaLTC2,nt.pointLights.value=Q.state.point,nt.pointLightShadows.value=Q.state.pointShadow,nt.hemisphereLights.value=Q.state.hemi,nt.directionalShadowMap.value=Q.state.directionalShadowMap,nt.directionalShadowMatrix.value=Q.state.directionalShadowMatrix,nt.spotShadowMap.value=Q.state.spotShadowMap,nt.spotLightMatrix.value=Q.state.spotLightMatrix,nt.spotLightMap.value=Q.state.spotLightMap,nt.pointShadowMap.value=Q.state.pointShadowMap,nt.pointShadowMatrix.value=Q.state.pointShadowMatrix),ae.currentProgram=dt,ae.uniformsList=null,dt}function sn(I){if(I.uniformsList===null){const Z=I.currentProgram.getUniforms();I.uniformsList=yl.seqWithValue(Z.seq,I.uniforms)}return I.uniformsList}function ai(I,Z){const re=te.get(I);re.outputColorSpace=Z.outputColorSpace,re.batching=Z.batching,re.batchingColor=Z.batchingColor,re.instancing=Z.instancing,re.instancingColor=Z.instancingColor,re.instancingMorph=Z.instancingMorph,re.skinning=Z.skinning,re.morphTargets=Z.morphTargets,re.morphNormals=Z.morphNormals,re.morphColors=Z.morphColors,re.morphTargetsCount=Z.morphTargetsCount,re.numClippingPlanes=Z.numClippingPlanes,re.numIntersection=Z.numClipIntersection,re.vertexAlphas=Z.vertexAlphas,re.vertexTangents=Z.vertexTangents,re.toneMapping=Z.toneMapping}function Ui(I,Z,re,ae,Q){Z.isScene!==!0&&(Z=ge),se.resetTextureUnits();const Ae=Z.fog,ze=ae.isMeshStandardMaterial?Z.environment:null,je=P===null?_.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:In,Xe=(ae.isMeshStandardMaterial?Be:Re).get(ae.envMap||ze),at=ae.vertexColors===!0&&!!re.attributes.color&&re.attributes.color.itemSize===4,dt=!!re.attributes.tangent&&(!!ae.normalMap||ae.anisotropy>0),nt=!!re.morphAttributes.position,yt=!!re.morphAttributes.normal,zt=!!re.morphAttributes.color;let Qt=Ki;ae.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(Qt=_.toneMapping);const Xt=re.morphAttributes.position||re.morphAttributes.normal||re.morphAttributes.color,Gt=Xt!==void 0?Xt.length:0,rt=te.get(ae),jt=p.state.lights;if(ue===!0&&(Y===!0||I!==S)){const bn=I===S&&ae.id===x;ve.setState(ae,I,bn)}let Pt=!1;ae.version===rt.__version?(rt.needsLights&&rt.lightsStateVersion!==jt.state.version||rt.outputColorSpace!==je||Q.isBatchedMesh&&rt.batching===!1||!Q.isBatchedMesh&&rt.batching===!0||Q.isBatchedMesh&&rt.batchingColor===!0&&Q.colorTexture===null||Q.isBatchedMesh&&rt.batchingColor===!1&&Q.colorTexture!==null||Q.isInstancedMesh&&rt.instancing===!1||!Q.isInstancedMesh&&rt.instancing===!0||Q.isSkinnedMesh&&rt.skinning===!1||!Q.isSkinnedMesh&&rt.skinning===!0||Q.isInstancedMesh&&rt.instancingColor===!0&&Q.instanceColor===null||Q.isInstancedMesh&&rt.instancingColor===!1&&Q.instanceColor!==null||Q.isInstancedMesh&&rt.instancingMorph===!0&&Q.morphTexture===null||Q.isInstancedMesh&&rt.instancingMorph===!1&&Q.morphTexture!==null||rt.envMap!==Xe||ae.fog===!0&&rt.fog!==Ae||rt.numClippingPlanes!==void 0&&(rt.numClippingPlanes!==ve.numPlanes||rt.numIntersection!==ve.numIntersection)||rt.vertexAlphas!==at||rt.vertexTangents!==dt||rt.morphTargets!==nt||rt.morphNormals!==yt||rt.morphColors!==zt||rt.toneMapping!==Qt||rt.morphTargetsCount!==Gt)&&(Pt=!0):(Pt=!0,rt.__version=ae.version);let Fn=rt.currentProgram;Pt===!0&&(Fn=At(ae,Z,Q));let ns=!1,Bn=!1,yo=!1;const Yt=Fn.getUniforms(),jn=rt.uniforms;if(U.useProgram(Fn.program)&&(ns=!0,Bn=!0,yo=!0),ae.id!==x&&(x=ae.id,Bn=!0),ns||S!==I){U.buffers.depth.getReversed()&&I.reversedDepth!==!0&&(I._reversedDepth=!0,I.updateProjectionMatrix()),Yt.setValue(O,"projectionMatrix",I.projectionMatrix),Yt.setValue(O,"viewMatrix",I.matrixWorldInverse);const Ln=Yt.map.cameraPosition;Ln!==void 0&&Ln.setValue(O,oe.setFromMatrixPosition(I.matrixWorld)),W.logarithmicDepthBuffer&&Yt.setValue(O,"logDepthBufFC",2/(Math.log(I.far+1)/Math.LN2)),(ae.isMeshPhongMaterial||ae.isMeshToonMaterial||ae.isMeshLambertMaterial||ae.isMeshBasicMaterial||ae.isMeshStandardMaterial||ae.isShaderMaterial)&&Yt.setValue(O,"isOrthographic",I.isOrthographicCamera===!0),S!==I&&(S=I,Bn=!0,yo=!0)}if(Q.isSkinnedMesh){Yt.setOptional(O,Q,"bindMatrix"),Yt.setOptional(O,Q,"bindMatrixInverse");const bn=Q.skeleton;bn&&(bn.boneTexture===null&&bn.computeBoneTexture(),Yt.setValue(O,"boneTexture",bn.boneTexture,se))}Q.isBatchedMesh&&(Yt.setOptional(O,Q,"batchingTexture"),Yt.setValue(O,"batchingTexture",Q._matricesTexture,se),Yt.setOptional(O,Q,"batchingIdTexture"),Yt.setValue(O,"batchingIdTexture",Q._indirectTexture,se),Yt.setOptional(O,Q,"batchingColorTexture"),Q._colorsTexture!==null&&Yt.setValue(O,"batchingColorTexture",Q._colorsTexture,se));const Yn=re.morphAttributes;if((Yn.position!==void 0||Yn.normal!==void 0||Yn.color!==void 0)&&_e.update(Q,re,Fn),(Bn||rt.receiveShadow!==Q.receiveShadow)&&(rt.receiveShadow=Q.receiveShadow,Yt.setValue(O,"receiveShadow",Q.receiveShadow)),ae.isMeshGouraudMaterial&&ae.envMap!==null&&(jn.envMap.value=Xe,jn.flipEnvMap.value=Xe.isCubeTexture&&Xe.isRenderTargetTexture===!1?-1:1),ae.isMeshStandardMaterial&&ae.envMap===null&&Z.environment!==null&&(jn.envMapIntensity.value=Z.environmentIntensity),Bn&&(Yt.setValue(O,"toneMappingExposure",_.toneMappingExposure),rt.needsLights&&_o(jn,yo),Ae&&ae.fog===!0&&he.refreshFogUniforms(jn,Ae),he.refreshMaterialUniforms(jn,ae,D,k,p.state.transmissionRenderTarget[I.id]),yl.upload(O,sn(rt),jn,se)),ae.isShaderMaterial&&ae.uniformsNeedUpdate===!0&&(yl.upload(O,sn(rt),jn,se),ae.uniformsNeedUpdate=!1),ae.isSpriteMaterial&&Yt.setValue(O,"center",Q.center),Yt.setValue(O,"modelViewMatrix",Q.modelViewMatrix),Yt.setValue(O,"normalMatrix",Q.normalMatrix),Yt.setValue(O,"modelMatrix",Q.matrixWorld),ae.isShaderMaterial||ae.isRawShaderMaterial){const bn=ae.uniformsGroups;for(let Ln=0,Mc=bn.length;Ln<Mc;Ln++){const Ir=bn[Ln];ot.update(Ir,Fn),ot.bind(Ir,Fn)}}return Fn}function _o(I,Z){I.ambientLightColor.needsUpdate=Z,I.lightProbe.needsUpdate=Z,I.directionalLights.needsUpdate=Z,I.directionalLightShadows.needsUpdate=Z,I.pointLights.needsUpdate=Z,I.pointLightShadows.needsUpdate=Z,I.spotLights.needsUpdate=Z,I.spotLightShadows.needsUpdate=Z,I.rectAreaLights.needsUpdate=Z,I.hemisphereLights.needsUpdate=Z}function rr(I){return I.isMeshLambertMaterial||I.isMeshToonMaterial||I.isMeshPhongMaterial||I.isMeshStandardMaterial||I.isShadowMaterial||I.isShaderMaterial&&I.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(I,Z,re){const ae=te.get(I);ae.__autoAllocateDepthBuffer=I.resolveDepthBuffer===!1,ae.__autoAllocateDepthBuffer===!1&&(ae.__useRenderToTexture=!1),te.get(I.texture).__webglTexture=Z,te.get(I.depthTexture).__webglTexture=ae.__autoAllocateDepthBuffer?void 0:re,ae.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(I,Z){const re=te.get(I);re.__webglFramebuffer=Z,re.__useDefaultFramebuffer=Z===void 0};const xo=O.createFramebuffer();this.setRenderTarget=function(I,Z=0,re=0){P=I,E=Z,w=re;let ae=!0,Q=null,Ae=!1,ze=!1;if(I){const Xe=te.get(I);if(Xe.__useDefaultFramebuffer!==void 0)U.bindFramebuffer(O.FRAMEBUFFER,null),ae=!1;else if(Xe.__webglFramebuffer===void 0)se.setupRenderTarget(I);else if(Xe.__hasExternalTextures)se.rebindTextures(I,te.get(I.texture).__webglTexture,te.get(I.depthTexture).__webglTexture);else if(I.depthBuffer){const nt=I.depthTexture;if(Xe.__boundDepthTexture!==nt){if(nt!==null&&te.has(nt)&&(I.width!==nt.image.width||I.height!==nt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");se.setupDepthRenderbuffer(I)}}const at=I.texture;(at.isData3DTexture||at.isDataArrayTexture||at.isCompressedArrayTexture)&&(ze=!0);const dt=te.get(I).__webglFramebuffer;I.isWebGLCubeRenderTarget?(Array.isArray(dt[Z])?Q=dt[Z][re]:Q=dt[Z],Ae=!0):I.samples>0&&se.useMultisampledRTT(I)===!1?Q=te.get(I).__webglMultisampledFramebuffer:Array.isArray(dt)?Q=dt[re]:Q=dt,R.copy(I.viewport),N.copy(I.scissor),F=I.scissorTest}else R.copy(ne).multiplyScalar(D).floor(),N.copy(ce).multiplyScalar(D).floor(),F=Me;if(re!==0&&(Q=xo),U.bindFramebuffer(O.FRAMEBUFFER,Q)&&ae&&U.drawBuffers(I,Q),U.viewport(R),U.scissor(N),U.setScissorTest(F),Ae){const Xe=te.get(I.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+Z,Xe.__webglTexture,re)}else if(ze){const Xe=Z;for(let at=0;at<I.textures.length;at++){const dt=te.get(I.textures[at]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+at,dt.__webglTexture,re,Xe)}}else if(I!==null&&re!==0){const Xe=te.get(I.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Xe.__webglTexture,re)}x=-1},this.readRenderTargetPixels=function(I,Z,re,ae,Q,Ae,ze,je=0){if(!(I&&I.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Xe=te.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&ze!==void 0&&(Xe=Xe[ze]),Xe){U.bindFramebuffer(O.FRAMEBUFFER,Xe);try{const at=I.textures[je],dt=at.format,nt=at.type;if(!W.textureFormatReadable(dt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!W.textureTypeReadable(nt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Z>=0&&Z<=I.width-ae&&re>=0&&re<=I.height-Q&&(I.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+je),O.readPixels(Z,re,ae,Q,$e.convert(dt),$e.convert(nt),Ae))}finally{const at=P!==null?te.get(P).__webglFramebuffer:null;U.bindFramebuffer(O.FRAMEBUFFER,at)}}},this.readRenderTargetPixelsAsync=async function(I,Z,re,ae,Q,Ae,ze,je=0){if(!(I&&I.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Xe=te.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&ze!==void 0&&(Xe=Xe[ze]),Xe)if(Z>=0&&Z<=I.width-ae&&re>=0&&re<=I.height-Q){U.bindFramebuffer(O.FRAMEBUFFER,Xe);const at=I.textures[je],dt=at.format,nt=at.type;if(!W.textureFormatReadable(dt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!W.textureTypeReadable(nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const yt=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,yt),O.bufferData(O.PIXEL_PACK_BUFFER,Ae.byteLength,O.STREAM_READ),I.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+je),O.readPixels(Z,re,ae,Q,$e.convert(dt),$e.convert(nt),0);const zt=P!==null?te.get(P).__webglFramebuffer:null;U.bindFramebuffer(O.FRAMEBUFFER,zt);const Qt=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await o_(O,Qt,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,yt),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,Ae),O.deleteBuffer(yt),O.deleteSync(Qt),Ae}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(I,Z=null,re=0){const ae=Math.pow(2,-re),Q=Math.floor(I.image.width*ae),Ae=Math.floor(I.image.height*ae),ze=Z!==null?Z.x:0,je=Z!==null?Z.y:0;se.setTexture2D(I,0),O.copyTexSubImage2D(O.TEXTURE_2D,re,0,0,ze,je,Q,Ae),U.unbindTexture()};const $n=O.createFramebuffer(),Oi=O.createFramebuffer();this.copyTextureToTexture=function(I,Z,re=null,ae=null,Q=0,Ae=null){Ae===null&&(Q!==0?(aa("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Ae=Q,Q=0):Ae=0);let ze,je,Xe,at,dt,nt,yt,zt,Qt;const Xt=I.isCompressedTexture?I.mipmaps[Ae]:I.image;if(re!==null)ze=re.max.x-re.min.x,je=re.max.y-re.min.y,Xe=re.isBox3?re.max.z-re.min.z:1,at=re.min.x,dt=re.min.y,nt=re.isBox3?re.min.z:0;else{const Yn=Math.pow(2,-Q);ze=Math.floor(Xt.width*Yn),je=Math.floor(Xt.height*Yn),I.isDataArrayTexture?Xe=Xt.depth:I.isData3DTexture?Xe=Math.floor(Xt.depth*Yn):Xe=1,at=0,dt=0,nt=0}ae!==null?(yt=ae.x,zt=ae.y,Qt=ae.z):(yt=0,zt=0,Qt=0);const Gt=$e.convert(Z.format),rt=$e.convert(Z.type);let jt;Z.isData3DTexture?(se.setTexture3D(Z,0),jt=O.TEXTURE_3D):Z.isDataArrayTexture||Z.isCompressedArrayTexture?(se.setTexture2DArray(Z,0),jt=O.TEXTURE_2D_ARRAY):(se.setTexture2D(Z,0),jt=O.TEXTURE_2D),O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,Z.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Z.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,Z.unpackAlignment);const Pt=O.getParameter(O.UNPACK_ROW_LENGTH),Fn=O.getParameter(O.UNPACK_IMAGE_HEIGHT),ns=O.getParameter(O.UNPACK_SKIP_PIXELS),Bn=O.getParameter(O.UNPACK_SKIP_ROWS),yo=O.getParameter(O.UNPACK_SKIP_IMAGES);O.pixelStorei(O.UNPACK_ROW_LENGTH,Xt.width),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Xt.height),O.pixelStorei(O.UNPACK_SKIP_PIXELS,at),O.pixelStorei(O.UNPACK_SKIP_ROWS,dt),O.pixelStorei(O.UNPACK_SKIP_IMAGES,nt);const Yt=I.isDataArrayTexture||I.isData3DTexture,jn=Z.isDataArrayTexture||Z.isData3DTexture;if(I.isDepthTexture){const Yn=te.get(I),bn=te.get(Z),Ln=te.get(Yn.__renderTarget),Mc=te.get(bn.__renderTarget);U.bindFramebuffer(O.READ_FRAMEBUFFER,Ln.__webglFramebuffer),U.bindFramebuffer(O.DRAW_FRAMEBUFFER,Mc.__webglFramebuffer);for(let Ir=0;Ir<Xe;Ir++)Yt&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,te.get(I).__webglTexture,Q,nt+Ir),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,te.get(Z).__webglTexture,Ae,Qt+Ir)),O.blitFramebuffer(at,dt,ze,je,yt,zt,ze,je,O.DEPTH_BUFFER_BIT,O.NEAREST);U.bindFramebuffer(O.READ_FRAMEBUFFER,null),U.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(Q!==0||I.isRenderTargetTexture||te.has(I)){const Yn=te.get(I),bn=te.get(Z);U.bindFramebuffer(O.READ_FRAMEBUFFER,$n),U.bindFramebuffer(O.DRAW_FRAMEBUFFER,Oi);for(let Ln=0;Ln<Xe;Ln++)Yt?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Yn.__webglTexture,Q,nt+Ln):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Yn.__webglTexture,Q),jn?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,bn.__webglTexture,Ae,Qt+Ln):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,bn.__webglTexture,Ae),Q!==0?O.blitFramebuffer(at,dt,ze,je,yt,zt,ze,je,O.COLOR_BUFFER_BIT,O.NEAREST):jn?O.copyTexSubImage3D(jt,Ae,yt,zt,Qt+Ln,at,dt,ze,je):O.copyTexSubImage2D(jt,Ae,yt,zt,at,dt,ze,je);U.bindFramebuffer(O.READ_FRAMEBUFFER,null),U.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else jn?I.isDataTexture||I.isData3DTexture?O.texSubImage3D(jt,Ae,yt,zt,Qt,ze,je,Xe,Gt,rt,Xt.data):Z.isCompressedArrayTexture?O.compressedTexSubImage3D(jt,Ae,yt,zt,Qt,ze,je,Xe,Gt,Xt.data):O.texSubImage3D(jt,Ae,yt,zt,Qt,ze,je,Xe,Gt,rt,Xt):I.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,Ae,yt,zt,ze,je,Gt,rt,Xt.data):I.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,Ae,yt,zt,Xt.width,Xt.height,Gt,Xt.data):O.texSubImage2D(O.TEXTURE_2D,Ae,yt,zt,ze,je,Gt,rt,Xt);O.pixelStorei(O.UNPACK_ROW_LENGTH,Pt),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Fn),O.pixelStorei(O.UNPACK_SKIP_PIXELS,ns),O.pixelStorei(O.UNPACK_SKIP_ROWS,Bn),O.pixelStorei(O.UNPACK_SKIP_IMAGES,yo),Ae===0&&Z.generateMipmaps&&O.generateMipmap(jt),U.unbindTexture()},this.initRenderTarget=function(I){te.get(I).__webglFramebuffer===void 0&&se.setupRenderTarget(I)},this.initTexture=function(I){I.isCubeTexture?se.setTextureCube(I,0):I.isData3DTexture?se.setTexture3D(I,0):I.isDataArrayTexture||I.isCompressedArrayTexture?se.setTexture2DArray(I,0):se.setTexture2D(I,0),U.unbindTexture()},this.resetState=function(){E=0,w=0,P=null,U.reset(),Le.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ei}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=wt._getDrawingBufferColorSpace(e),t.unpackColorSpace=wt._getUnpackColorSpace()}}const et={lacquer:12078137,cinnabar:13657161,oxblood:8404280,ink:4863810,gold:15381085,giltLight:16767889,bronze:9790527,silk:16768148,tile:6447991,tileLip:10065058,ridge:4276820,jade:5537648,leaf:9676154,plaster:16771538,stone:14007730,paving:15915198,bark:6899011,blush:16364994,blossomLight:16771807,blossomDeep:14782887,skyTop:10856667,skyMid:14339549,skyHaze:16768968,cloud:16772565,skyNight:4609664,nightMid:8747932,nightHaze:12886955,lake:7583422,lakeDeep:5345188};function Fw({code:i,outline:e}){const t={D8:[[2,.26,1.7,8.6],[3,.73,1.7,8.6]],D14:[[2,.13,1.48,3.9],[2,.83,1.48,3.9],[5,.45,1.2,4.1]],D4:[[7,.76,1.55,4.6],[0,.34,1.35,4.6]],D6:[[4,.22,1.44,4.9]],D2:[[3,.65,1.32,3.3]],D9:[[4,.26,1.55,4.4]],D10:[[0,.4,1.43,4],[9,.55,1.32,4]],D11:[[7,.77,1.65,5.1],[10,.56,1.55,4.5]],D12:[[0,.3,1.36,3.5]],D1:[[3,.78,1.24,3.1]]}[i];if(!t)return[];const n=Math.sign(e.reduce((r,[s,o],a)=>{const[l,c]=e[(a+1)%e.length];return r+s*c-l*o},0));return t.map(([r,s,o,a])=>{const[l,c]=e[r],[u,h]=e[(r+1)%e.length],d=Math.hypot(u-l,h-c),f=n*(h-c)/d,m=n*(l-u)/d,v=i==="D8"?1.46:.93;return{x:l+(u-l)*s+f*v,z:c+(h-c)*s+m*v,nx:f,nz:m,scale:o,lift:a}})}function Bw(i,e,t,n,r){return r?e>.68&&t>.6&&n>.52?i.stone:i.tile:e>t*1.28&&e>n*1.28?t<e*.59?i.lacquer:i.cinnabar:Math.max(e,t,n)<.37?e>n*1.13?i.bronze:i.ridge:e>t*1.1&&t>n*1.16?i.gold:e+t+n>1.95?i.plaster:i.stone}function kw(i,e,t){const n=i.map(([f,,m])=>f*t-m*e),r=i.map(f=>f[1]),s=Math.min(...n),o=Math.min(...r),a=Math.max(.001,Math.max(...n)-s),l=Math.max(.001,Math.max(...r)-o),c=Math.max(1,Math.round(a/1.7))/a,u=Math.max(1,Math.round(l/3.1))/l,h=i[0][0]*e+i[0][2]*t,d=Math.abs(Math.round((s*2+a)*3+o*7+h*2))%83;return i.map((f,m)=>[(n[m]-s)*c,(r[m]-o)*u,d])}function zw(i=!1){const e=i?"let":"float",t=i?"vec2f":"vec2",n=i?"vec3f":"vec3",r=i?"let":t,s=i?"let":n,a=[[0,.205,.145,.075],[.145,.075,.145,0],[.145,.075,.3,.075],[.3,.075,.3,.2],[.3,.2,.2,.2],[.2,.2,.2,.32],[.2,.32,.35,.32],[.35,.32,.35,.25],[.35,.25,.46,.25]].map(([l,c,u,h])=>"fretLine(q,"+t+"("+l.toFixed(3)+","+c.toFixed(3)+"),"+t+"("+u.toFixed(3)+","+h.toFixed(3)+"))");return`
  ${i?"fn fretLine(p:vec2f,a:vec2f,b:vec2f)->f32":"float fretLine(vec2 p,vec2 a,vec2 b)"} {
    ${r} ab=b-a;return length(p-a-ab*clamp(dot(p-a,ab)/dot(ab,ab),0.,1.));
  }
  ${i?"fn festivalWindow(pane:vec2f,seed:f32)->vec3f":"vec3 festivalWindow(vec2 pane,float seed)"} {
    ${r} q=abs(fract(pane)-.5); ${r} cell=floor(pane);
    ${e} room=fract((cell.x+seed)*.381966+(cell.y+seed)*.27639);
    ${e} sheen=smoothstep(.32,.39,fract(pane.y*.45-pane.x*.18+seed*.24));
    ${s} paper=mix(${n}(.79,.53,.31),${n}(1.,.86,.56),.25+.42*room+.26*sheen);
    ${s} glass=mix(${n}(.14,.17,.245),${n}(.51,.54,.60),.20+.35*fract(pane.y)+.27*sheen);
    ${e} warm=step(.43,room); ${s} base=mix(glass,paper,warm);
    ${r} fw=fwidth(pane); ${e} aa=clamp(max(fw.x,fw.y)*.65,.003,.10);
    ${e} nearEnough=1.-smoothstep(.045,.17,max(fw.x,fw.y));
    ${e} rail=min(abs(q.y-.36),.5-max(q.x,q.y));
    ${e} fret=${a.reduce((l,c)=>"min("+l+","+c+")")};
    ${e} line=(1.-smoothstep(.010,.015+aa,min(fret,abs(q.x-.46))))*nearEnough;
    ${s} lattice=mix(base,${n}(.32,.117,.058),line*warm*step(.60,room)*.90);
    return mix(lattice,${n}(.22,.115,.10),(1.-smoothstep(.016,.026+aa,rail))*min(1.,.065/aa)*.82);
  }`}function Vw(i=!1){const e=i?"let":"float",t=i?"vec3f":"vec3",n=i?"let":"vec3";return`
  ${i?"fn cloudCap(turn:f32,count:f32,phase:f32)->f32":"float cloudCap(float turn,float count,float phase)"}{
    ${e} x=2.*fract(turn*count+phase)-1.;return sqrt(max(0.,1.-x*x));
  }
  ${i?"fn festivalHorizon(base:vec3f,angle:f32,h:f32,night:f32)->vec3f":"vec3 festivalHorizon(vec3 base,float angle,float h,float night)"}{
    ${e} turn=angle/6.283185+.012*sin(angle*3.)+.005*cos(angle*5.);
    ${e} mass=smoothstep(-.27,.86,sin(angle*5.+.8)+.61*cos(angle*3.-.5));
    ${e} foot=.055+.016*sin(angle*4.)+.007*cos(angle*19.);
    ${e} billow=.087*cloudCap(turn,13.,.23)+.053*cloudCap(turn,29.,.31)+.024*cloudCap(turn,54.,.65);
    ${e} rim=foot+(.018+billow)*mass;
    ${e} cloud=smoothstep(foot-.005,foot+.005,h)*(1.-smoothstep(rim-.0015,rim+.0015,h))*smoothstep(.08,.28,mass);
    ${e} shelf=foot+mass*(.022+.040*cloudCap(turn,20.,.61)+.020*cloudCap(turn,42.,.13));
    ${e} fold=smoothstep(shelf-.002,shelf+.002,h);
    ${n} cumulus=mix(${t}(.85,.63,.65),${t}(1.,.89,.74),fold);
    ${e} rimLight=smoothstep(rim-.019,rim-.005,h);
    ${n} cloudPaint=mix(cumulus,${t}(1.,.96,.83),rimLight*.69);
    ${e} sun=smoothstep(-.25,1.,cos(angle+.50))*(1.-smoothstep(.08,.40,h))*(1.-night);
    ${n} paperSky=mix(base,${t}(1.,.78,.65),sun*.26);
    ${n} air=mix(paperSky,mix(cloudPaint,cloudPaint*${t}(.48,.46,.68),night),cloud);
    ${e} farHill=.042+.051*abs(sin(angle*4.))+.015*sin(angle*9.)+.007*cos(angle*23.);
    ${e} nearHill=.012+.032*abs(cos(angle*4.+.9))+.012*sin(angle*13.);
    ${e} crag=smoothstep(.41,.44,fract(turn*10.+h*3.4+.11*sin(angle*20.)));
    ${n} farColour=mix(${t}(.52,.46,.62),${t}(.68,.54,.61),crag*.66);
    ${n} hills=mix(air,mix(farColour,${t}(.18,.19,.34),night),1.-smoothstep(farHill-.001,farHill+.001,h));
    ${n} ridge=mix(hills,mix(${t}(.34,.41,.46),${t}(.105,.17,.22),night),1.-smoothstep(nearHill-.001,nearHill+.001,h));
    ${e} grove=-.012+.010*sin(angle*6.)+.009*abs(sin(angle*29.))+.004*cos(angle*47.);
    ${n} foothill=mix(ridge,mix(${t}(.41,.46,.42),${t}(.18,.20,.26),night),1.-smoothstep(grove-.001,grove+.001,h));
    return mix(mix(${t}(.65,.59,.55),${t}(.28,.24,.31),night),foothill,smoothstep(-.082,-.006,h));
  }`}function Hw(i=!1){const e=i?"let":"float",t=i?"vec2f":"vec2",n=i?"let":"vec2";return`
  ${i?"fn tileWash(chart:vec2f)->f32":"float tileWash(vec2 chart)"}{
    ${n} uv=chart/${t}(.37,.68); ${n} fw=fwidth(uv);
    ${e} barrel=fract(uv.x); ${e} cap=cos(6.283185*(barrel-.25));
    ${e} shadow=smoothstep(.70,.92,cos(6.283185*(barrel-.67)));
    ${e} row=fract(uv.y+fract(floor(uv.x)*.381966)*.48);
    ${e} joint=1.-smoothstep(.012,.031+min(.16,fw.y*.65),min(row,1.-row));
    return 1.+(.17*cap-.24*shadow)*(1.-smoothstep(.26,1.,fw.x))-.20*joint*(1.-smoothstep(.23,.85,fw.y));
  }`}function Gw(i=!1){const e=i?"let":"float",t=i?"vec2f":"vec2",n=i?"vec3f":"vec3",r=i?"let":"vec2";return`
  ${i?"fn petalDabs(uv:vec2f)->vec2f":"vec2 petalDabs(vec2 uv)"}{
    ${r} cell=floor(uv);
    ${e} seed=fract(17.17*fract(dot(cell,${t}(.31831,.36788)))*(1.+fract(dot(cell,${t}(.75488,.56984)))));
    ${r} q=fract(uv)-.5-.32*(fract(seed*${t}(9.71,18.33))-.5);
    ${e} angle=${i?"atan2":"atan"}(q.y,q.x+.00001)+9.*seed;
    ${e} radius=length(q);
    ${e} rim=(.30+.064*cos(5.*angle)-.021*cos(10.*angle))*(.75+.36*seed);
    ${r} fw=fwidth(uv); ${e} aa=clamp(max(fw.x,fw.y)*.6,.018,.19);
    ${e} face=(1.-smoothstep(rim-aa,rim+aa,radius))*(.34+.66*smoothstep(-.18,.12,q.y-q.x));
    ${e} throat=(1.-smoothstep(.048,.11+aa,radius))+.45*(1.-smoothstep(.01,.04+aa,abs(rim-radius)))*smoothstep(.01,.21,q.x-q.y);
    return ${t}(face,throat)*smoothstep(.07,.52,seed)*(1.-smoothstep(.22,.58,max(fw.x,fw.y)));
  }
  ${i?"fn flowerWash(base:vec3f,p:vec3f)->vec3f":"vec3 flowerWash(vec3 base,vec3 p)"}{
    ${i?"let":n} dx=${i?"dpdx":"dFdx"}(p);
    ${i?"let":n} dy=${i?"dpdy":"dFdy"}(p);
    ${i?"let":n} n=abs(cross(dx,dy))+${n}(.000001);
    ${i?"let":n} w=n*n/max(dot(n,n),.000000000001);
    ${i?"let":n} pos=p*4.9+.37*sin(p.zxy*3.6);
    ${r} dabs=w.x*petalDabs(pos.yz)+w.y*petalDabs(pos.zx+1.7)+w.z*petalDabs(pos.xy-2.4);
    ${e} mottling=sin(6.9*p.x+2.1*sin(5.4*p.z))+sin(8.1*p.y+1.9*sin(4.5*p.x))+sin(5.8*p.z-1.1*sin(7.2*p.y));
    ${e} shade=1.-smoothstep(-.74,-.40,mottling);
    ${i?"let":n} wash=base*mix(${n}(1.),${n}(.84,.55,.69),shade*.72);
    ${i?"let":n} bloom=mix(wash,${n}(1.,.83,.80),dabs.x*(.22+.57*smoothstep(-1.3,.8,mottling)));
    return mix(bloom,bloom*${n}(.78,.48,.57),dabs.y*.53);
  }`}function Ww(i=!1){const e=i?"let":"float",t=i?"vec2f":"vec2",n=i?"vec3f":"vec3",r=i?"let":"vec2",s=i?"let":"vec3";return`
  ${i?"fn festivalWater(p:vec2f,planeView:vec2f,t:f32,mirror:vec3f,depth:f32,grazing:f32)->vec3f":"vec3 festivalWater(vec2 p,vec2 planeView,float t,vec3 mirror,float depth,float grazing)"}{
    ${r} axis=${t}(p.x*.90+p.y*.43,p.y*.90-p.x*.43);
    ${r} cell=floor(p/2.20);
    ${s} k=fract(cell.xyx*${n}(.1031,.1030,.0973));
    ${s} bits=k+dot(k,k.yzx+33.33);
    ${s} seed=fract((bits.xxy+bits.yzz)*bits.zyx);
    ${r} offset=(fract(p/2.20)-.5-(seed.xy-.5)*.46)*2.20;
    ${r} dir=normalize(planeView+${t}(.0,.0001));
    ${e} along=dot(offset,${t}(dir.y,-dir.x));
    ${e} taper=1.-smoothstep(.07,.28+.37*seed.x,abs(along));
    ${e} drift=sin(t*.53+seed.z*6.283+along*1.3)*.10;
    ${e} aa=max(.009,dot(fwidth(p),abs(dir))*.50);
    ${e} line=(1.-smoothstep(.016,.045+min(.23,aa),abs(dot(offset,dir)-drift)))*taper*smoothstep(.45,.77,seed.y);
    ${e} eddy=.5+.5*sin(axis.y*.28+.92*sin(axis.x*.16+t*.21));
    ${s} body=mix(${n}(.16,.47,.43),${n}(.050,.27,.34),depth)*(.93+.08*eddy);
    ${e} reflection=.21+.23*grazing+.064*eddy+.17*smoothstep(.36,.72,mirror.r-mirror.b+.34);
    ${s} lake=mix(body,mirror*${n}(.85,.95,.97),reflection);
    ${s} stroke=mix(${n}(.75,.91,.85),${n}(1.,.85,.66),smoothstep(.08,.38,mirror.r-mirror.b));
    return mix(lake,stroke,line*(1.-smoothstep(.18,.61,aa))*.75);
  }`}function Xw(i=!1){const e=i?"let":"float",t=i?"vec2f":"vec2",n=i?"let":"vec2";return`
  ${i?"fn stoneWash(chart:vec2f)->f32":"float stoneWash(vec2 chart)"}{
    ${n} course=chart/${t}(2.05,1.08);
    ${n} uv=course+${t}(fract(floor(course.y)*.5),0.);
    ${n} edge=.5-abs(fract(uv)-.5); ${n} fw=max(fwidth(uv),${t}(.001));
    ${n} joint=(1.-smoothstep(${t}(.004),${t}(.014)+fw*.50,edge))*min(${t}(1.),.042/fw);
    ${e} stone=fract(dot(floor(uv),${t}(.381966,.618034)));
    return .94+stone*.075-.29*max(joint.x,joint.y);
  }`}const gi=600,Qi=.62,Ng=[485,599,900,833],Ug=[515,665,883,820],qw=[597,704],$w=[602,704],jw=[651,757],Yw=[769,760],Zw=[809,762],au={chimes:[625,706],water:[678,761],stars:[741,762]},hi={tutorial:[608,704],"river-1":[646,700],"river-2":[670,703],"market-1":[627,754],"market-2":[719,759],"garden-1":[786,756],shrine:[700,705]},wa=([i,e])=>[(i-900)*.86,(e-580)*.86],Kw=(i,e)=>[i/.86+900,e/.86+580],[Og,Fg]=wa([710,736]);function _r(i,e){const t=(i-Og)*Qi,n=(Fg-e)*Qi,r=Math.hypot(t,n,gi);return[t/r,n/r,gi/r]}function Hl(i){const e=gi/(i.z*Qi);return[Og+i.x*e,Fg-i.y*e]}function nn(i){const[e,t,n]=_r(...wa(i)),r=180/Math.PI;return{lat:Math.asin(t)*r,lon:Math.atan2(e,n)*r}}const Go=i=>gi+(i-5.7)*Qi,pc=gi,Gl=Math.PI/180,Bg=1e-10;function qt(i,e){const t=i*Gl,n=e*Gl;return new C(Math.cos(t)*Math.sin(n),Math.sin(t),Math.cos(t)*Math.cos(n))}function kg(i){const e=i.clone().normalize();return{lat:Math.asin(Math.max(-1,Math.min(1,e.y)))/Gl,lon:Math.atan2(e.x,e.z)/Gl}}function Tt(i,e=new C(0,0,-1)){const t=i.clone().normalize(),n=e.clone().addScaledVector(t,-e.dot(t));if(n.lengthSq()<Bg){const r=Math.abs(t.x)<.8?new C(1,0,0):new C(0,0,1);n.copy(r).addScaledVector(t,-r.dot(t))}return n.normalize()}function Jw(i){return Tt(i,new C(0,1,0))}function fa(i,e,t){const n=e.clone().normalize(),r=t.clone().normalize(),s=new Je;return n.dot(r)<-1+Bg?s.setFromAxisAngle(Tt(n,i),Math.PI):s.setFromUnitVectors(n,r),Tt(r,i.clone().applyQuaternion(s))}function xp(i,e,t,n,r=pc){if(!(r>0)||!Number.isFinite(r)||!Number.isFinite(n))throw new Error("Invalid sphere movement.");const s=i.clone().normalize(),o=Tt(s,t),a=new Je().setFromAxisAngle(new C().crossVectors(s,o).normalize(),n/r),l=s.applyQuaternion(a).normalize();return{normal:l,forward:Tt(l,e.clone().applyQuaternion(a)),direction:Tt(l,o.applyQuaternion(a))}}function ir(i,e){const t=i.clone().normalize(),n=Tt(t,e),r=new C().crossVectors(t,n).normalize();return new Je().setFromRotationMatrix(new Ye().makeBasis(r,t,n))}function _t(i,e,t=pc){return Math.acos(Math.max(-1,Math.min(1,i.clone().normalize().dot(e.clone().normalize()))))*t}function Wl(i,e,t){const n=i.clone().normalize(),r=e.clone().normalize(),s=Math.acos(Math.max(-1,Math.min(1,n.dot(r))));if(s<1e-8)return n;if(Math.PI-s<1e-7)return n.applyAxisAngle(Tt(n),Math.PI*t).normalize();const o=Math.sin(s);return n.multiplyScalar(Math.sin((1-t)*s)/o).addScaledVector(r,Math.sin(t*s)/o).normalize()}const It={ink:et.ink,leaf:5940600,leafDeep:4161376,leafPale:8699287,trunk:et.bark,trunkDark:7757666,blossom:et.blush,blossomLight:et.blossomLight,blossomDeep:et.blossomDeep,metal:12106950,metalDark:8883094,water:et.lake,stone:13025483,stoneDark:10722735,stoneWarm:13616828,torii:14172463,toriiDeep:10956579,shrineWood:11105359,shrineWoodDark:9068618,shrineRoof:6910078,rope:15787466,bamboo:9744491,bambooDeep:7310416,cedar:4156242,cedarDeep:3102016,cedarLit:6590571,cedarBark:8282448,willow:11060361},yp={2:[96,255],3:[108,188,255],4:[80,142,202,255],5:[74,124,172,214,255],soft:[187,255],soft3:[172,214,255]},lu=new Map;function Qw(i=3){const e=i;if(lu.has(e))return lu.get(e);const t=yp[i]||yp[3],n=new Uint8Array(t.length*4);for(let s=0;s<t.length;s++)n[s*4+0]=t[s],n[s*4+1]=t[s],n[s*4+2]=t[s],n[s*4+3]=255;const r=new _a(n,t.length,1,Hn);return r.minFilter=cn,r.magFilter=cn,r.generateMipmaps=!1,r.needsUpdate=!0,lu.set(e,r),r}const zg="lights_toon_pars_fragment",Mp="vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;",eb=`
	vec3 celBand = getGradientIrradiance( geometryNormal, directLight.direction );
	vec3 irradiance = celBand * mix( uShadowTint, vec3( 1.0 ), celBand ) * directLight.color;`;let Vg=!1,Hg="";{const i=pt[zg];i.includes(Mp)&&(Hg=`uniform vec3 uShadowTint;
`+i.replace(Mp,eb),Vg=!0)}function tb(i,e){if(!Vg)return i;const t={value:new Oe(e)};i.userData.shadowTint=t,i.onBeforeCompile=r=>{r.uniforms.uShadowTint=t,r.fragmentShader=r.fragmentShader.replace(`#include <${zg}>`,Hg)};const n=new Oe(e).getHexString();return i.customProgramCacheKey=()=>"celTint_"+n,i}const cu=new Map;function Ke(i={}){const{color:e=16777215,bands:t=3,tint:n=7102348,flat:r=!0,map:s=null,emissive:o=null,emissiveIntensity:a=1,transparent:l=!1,opacity:c=1,side:u=pi,alphaTest:h=0,depthWrite:d=null,fog:f=!0,alphaMap:m=null,vertexColors:v=!1,cache:g=!0}=i,p=g&&!s&&!m?[e,t,n,r,o,a,l,c,u,h,d,f,v].join("|"):null;if(p&&cu.has(p))return cu.get(p);const M=new xx({color:e,gradientMap:Qw(t),map:s,alphaMap:m,transparent:l,opacity:c,side:u,alphaTest:h,fog:f,vertexColors:v,emissive:o===null?0:o,emissiveIntensity:a});return d!==null&&(M.depthWrite=d),tb(M,n),p&&cu.set(p,M),M}const uu=new Map;function Zt(i={}){const{color:e=16777215,map:t=null,transparent:n=!1,opacity:r=1,side:s=pi,alphaTest:o=0,depthWrite:a=null,fog:l=!0,cache:c=!0,toneMapped:u=!0}=i,h=c&&!t?[e,n,r,s,o,a,l,u].join("|"):null;if(h&&uu.has(h))return uu.get(h);const d=new Wt({color:e,map:t,transparent:n,opacity:r,side:s,alphaTest:o,fog:l,toneMapped:u});return a!==null&&(d.depthWrite=a),h&&uu.set(h,d),d}function nb({code:i,outline:e,eave:t,treatment:n},r,s){const o=[0,1,0],a=e.length,l=(L,k)=>Math.hypot(k[0]-L[0],k[1]-L[1]),c=e.map((L,k)=>{const D=e[(k+1)%a],G=l(L,D);return{size:G,dx:(D[0]-L[0])/G,dz:(D[1]-L[1])/G}}),u=c.reduce((L,k)=>k.size>L.size?k:L),{dx:h,dz:d}=u,f=e.map(([L,k])=>L*h+k*d),m=e.map(([L,k])=>k*h-L*d),v=(Math.min(...f)+Math.max(...f))/2,g=(Math.min(...m)+Math.max(...m))/2,p=Math.max(...f)-v,M=Math.max(...m)-g,y=e.reduce((L,[k,D],G)=>{const[q,ne]=e[(G+1)%a];return L+k*ne-q*D},0)/2,_=a===4&&Math.abs(y)>p*M*3.78,A=(L,k,D,G=L,q=D)=>[(v+L)*h-(g+D)*d,k,(v+L)*d+(g+D)*h,G,q],E=(L,k)=>[L[0],L[1]-k,L[2],L[3],L[4]];function w(L,k,D,G,q,ne=o){const ce=(Me,le,ue)=>{const Y=le[0]-Me[0],ee=le[1]-Me[1],oe=le[2]-Me[2],fe=ue[0]-Me[0],ge=ue[1]-Me[1],Pe=ue[2]-Me[2],Te=ee*Pe-oe*ge,O=oe*fe-Y*Pe,B=Y*ge-ee*fe;Te*Te+O*O+B*B<1e-10||(Te*ne[0]+O*ne[1]+B*ne[2]<0?r(L,Me,ue,le):r(L,Me,le,ue))};ce(k,D,G),q&&ce(k,G,q)}function P(L,k,D){w("ridge",L,k,E(k,.19),E(L,.19),D),w("lacquer",E(L,.19),E(k,.19),E(k,.36),E(L,.36),D)}function x(L,k,D,G,q,ne,ce,Me){const le=[[-G,-q],[G,-q],[G,q],[-G,q]].map(([ue,Y])=>A(L+ue/2,D+ne,k+Y/2));w(ce,...le);for(let ue=0;ue<4;ue++){const Y=le[ue],ee=le[(ue+1)%4];w(Me,Y,ee,E(ee,ne),E(Y,ne),[ee[2]-Y[2],0,Y[0]-ee[0]])}}if(_&&(n==="tower"||n==="plant"||n==="barrel"||n==="solar"||i==="D9"&&n==="terrace")){const L=p+1.12,k=M+1.24,D=Math.max(2.9,Math.min(5.3,k*.53)),G=n==="tower",q=G?Math.min(L*.86,k*.82):.35,ne=[-1,-.9,-.73,-.48,0,.48,.73,.9,1],ce=[0,.32,.66,1],Me=(ue,Y)=>t+.37+D*(1-Y)**1.52+Math.abs(ue)**6*(.34+.64*Y*Y),le=(ue,Y,ee)=>A(ue*(L-q*(1-Y)),Me(ue,Y),ee*Y*k,ue*(L-q*(1-Y)),Y*k);for(const ue of[-1,1])for(let Y=1;Y<ne.length;Y++){const ee=ne[Y-1],oe=ne[Y];for(let Te=1;Te<ce.length;Te++){const O=ce[Te-1],B=ce[Te];w("tile",le(ee,O,ue),le(oe,O,ue),le(oe,B,ue),le(ee,B,ue))}const fe=le(ee,1,ue),ge=le(oe,1,ue);P(fe,ge,[-d*ue,0,h*ue]),w("oxblood",E(fe,.36),E(ge,.36),E(le(oe,.78,ue),.45),E(le(ee,.78,ue),.45),[0,-1,0]);const Pe=(Te,O,B)=>A(Te*(L-q),Me(Te,0)+B,O*ue);w("ridge",Pe(ee,.24,0),Pe(oe,.24,0),Pe(oe,.12,.23),Pe(ee,.12,.23)),w("tileLip",Pe(ee,.12,.23),Pe(oe,.12,.23),Pe(oe,0,.28),Pe(ee,0,.28))}for(const ue of[-1,1]){const Y=[ue*h,0,ue*d],ee=(oe,fe)=>{const ge=Me(ue,fe)-(1-Math.abs(oe)**2)*fe*(G?.6:.34);return A(ue*(L-q*(1-fe)),ge,oe*k*fe,oe*k*fe,fe*q)};for(let oe=1;oe<ce.length;oe++)for(let fe=1;fe<ne.length;fe++){const ge=ne[fe-1],Pe=ne[fe],Te=ce[oe-1],O=ce[oe];w(G?"tile":"plaster",ee(ge,Te),ee(Pe,Te),ee(Pe,O),ee(ge,O),Y)}for(let oe=1;oe<ne.length;oe++)P(ee(ne[oe-1],1),ee(ne[oe],1),Y);for(const oe of[-1,1])for(let fe=1;fe<ce.length;fe++){const ge=le(ue,ce[fe-1],oe),Pe=le(ue,ce[fe],oe),Te=O=>[O[0]+Y[0]*.13,O[1]+.09,O[2]+Y[2]*.13,O[3],O[4]];w("tileLip",ge,Pe,Te(Pe),Te(ge)),w("ridge",Te(ge),Te(Pe),E(Te(Pe),.2),E(Te(ge),.2),Y)}}return}const R=Math.sign(y),N=c.map((L,k)=>{const D=c[(k+a-1)%a],G=1/Math.max(.44,1+D.dx*L.dx+D.dz*L.dz);return[R*(D.dz+L.dz)*G,-R*(D.dx+L.dx)*G]}),F=n==="round",V=F?1.45:1.95,H=F?.75:1.08;for(let L=0;L<a;L++){const k=(L+1)%a,{size:D,dx:G,dz:q}=c[L],ne=[R*q,0,-R*G],ce=(le,ue)=>{const Y=(1-le)*e[L][0]+le*e[k][0],ee=(1-le)*e[L][1]+le*e[k][1],oe=H*ue-V*(1-ue),fe=F?0:.45*Math.max(0,1-Math.min(le,1-le)*D/2.6)**2,ge=Y+((1-le)*N[L][0]+le*N[k][0])*oe,Pe=ee+((1-le)*N[L][1]+le*N[k][1])*oe;return[ge,t+.27+(F?.68:1.24)*(1-ue)**1.55+fe*(.3+.7*ue),Pe,le*D,ue*(V+H)]},Me=F||D<4?[0,1]:[0,Math.min(.23,2.5/D),.5,1-Math.min(.23,2.5/D),1];for(let le=1;le<Me.length;le++){const ue=Me[le-1],Y=Me[le];for(const[ee,oe]of[[0,.5],[.5,1]])w("tile",ce(ue,ee),ce(Y,ee),ce(Y,oe),ce(ue,oe));P(ce(ue,1),ce(Y,1),ne),w("tileLip",E(ce(ue,0),-.035),E(ce(Y,0),-.035),E(ce(Y,.08),-.035),E(ce(ue,.08),-.035)),w("ridge",ce(ue,0),ce(Y,0),E(ce(Y,0),.65),E(ce(ue,0),.65),ne.map(ee=>-ee))}}if(F){const L=t*1.37,k=(G,q,ne)=>A(p*q*Math.cos(G),t+ne,M*q*Math.sin(G));for(const[G,q]of[[L,2.1],[L+3.12,1.18]])for(let ne=0;ne<8;ne++){const ce=G+q*ne/8,Me=G+q*(ne+1)/8;w("stone",k(ce,.42,.28),k(Me,.42,.28),k(Me,.72,.28),k(ce,.72,.28)),w("leaf",k(ce,.46,.31),k(Me,.46,.31),k(Me,.68,.31),k(ce,.68,.31));for(const le of[.42,.72]){const ue=k(ce,le,.28),Y=k(Me,le,.28),ee=le>.5?1:-1;w("jade",ue,Y,E(Y,.44),E(ue,.44),[ee*(Y[2]-ue[2]),0,ee*(ue[0]-Y[0])])}}const D=k(L+1.18,.56,.31);s?.(D[0],D[1],D[2],.53+p*.012,L)}else if(_&&Math.min(p,M)>4.5){const L=t+1.16,k=p-1.9,D=M-1.9;w("paving",A(-k,L,-D),A(k,L,-D),A(k,L,D),A(-k,L,D));for(const ce of[-1,1])x(-k*.4,ce*(D-.95),L,Math.min(7,k*.85),1.2,.35,"stone","stone"),x(-k*.4,ce*(D-.95),L+.33,Math.min(6.6,k*.8),.94,.33,"leaf","jade");const G=k*.42,q=Math.min(5.4,k*.74),ne=Math.min(3.7,D*.78);for(const ce of[-1,1])for(const Me of[-1,1])x(G+ce*q/2,Me*ne/2,L,.16,.16,2.25,"bronze","oxblood");for(const ce of[-1,1])x(G,ce*ne/2,L+2.16,q+.44,.17,.23,"bronze","oxblood");for(let ce=0;ce<7;ce++)x(G+(ce/6-.5)*q,0,L+2.36,.17,ne+.52,.12,"bronze","ridge")}}function ib(i,[e,t,n,r]){const s=document.createElement("canvas");s.width=384,s.height=Math.ceil(384*(r-t)/(n-e));const o=s.getContext("2d");o.setTransform(s.width/(n-e),0,0,s.height/(r-t),0,0),o.translate(-e,-t);const a=(d,f,m)=>`rgb(${Math.min(255,Math.round(d*4))} ${f} ${m})`;for(const[d,{outline:f,height:m}]of i.entries()){o.fillStyle=a(m,0,d*73%255),o.beginPath();for(const[v,[g,p]]of f.entries())v?o.lineTo(g,p):o.moveTo(g,p);o.closePath(),o.fill()}const l=new lc(s);l.flipY=!1,l.generateMipmaps=!1,l.minFilter=l.magFilter=cn;const c={value:0},u=Hl({x:0,y:0,z:1}),h=new Wt({side:vt});return h.onBeforeCompile=d=>{d.uniforms.festivalClock=c,d.uniforms.bankPlan={value:l},d.vertexShader=`varying vec3 lakePosition;
`+d.vertexShader.replace("#include <project_vertex>",`lakePosition=(modelMatrix*vec4(transformed,1.)).xyz;
#include <project_vertex>`),d.fragmentShader=`varying vec3 lakePosition; uniform float festivalClock; uniform sampler2D bankPlan;
      ${Ww()}
      vec3 paintedLake(){
        vec2 chart=vec2(${u})+vec2(lakePosition.x,-lakePosition.y)*${gi.toFixed(1)}/(lakePosition.z*${Qi});
        vec3 view=normalize(cameraPosition-lakePosition), up=normalize(lakePosition);
        float tilt=clamp(dot(view,up),0.,1.);
        vec3 tangent=view-up*dot(view,up);
        vec2 across=vec2(-tangent.x,tangent.y)/max(.001,length(tangent.xy));
        float slope=tilt/max(.06,length(tangent));
        vec3 reflected=mix(vec3(.44,.50,.65),vec3(.86,.71,.68),tilt);
        float shore=1.;
        for(int i=1;i<=12;i++){
          float d=float(i)*(2.2+float(i)*.53);
          vec2 site=chart+across*d;
          site+=vec2(.48,.22)*sin(chart.y*2.8+sin(chart.x*.56)+festivalClock*.56);
          vec2 uv=(site-vec2(${e},${t}))/vec2(${n-e},${r-t});
          if(any(lessThan(uv,vec2(0))) || any(greaterThan(uv,vec2(1))))break;
          vec3 bank=texture2D(bankPlan,uv).rgb;
          if(bank.r*63.75<max(.55,d*slope))continue;
          float light=step(.33,fract(dot(site,vec2(.28,.19))+bank.b*3.3))*step(.25,fract(d*slope*.32));
          reflected=bank.g>.6 ? vec3(.88,.49,.60) : bank.g>.15 ? vec3(.23,.35,.25)
            : mix(vec3(.38,.20,.19),vec3(.97,.66,.34),light);
          shore=smoothstep(0.,39.,d);break;
        }
        return festivalWater(chart,across,festivalClock,reflected,shore,1.-tilt);
      }
`+d.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
 diffuseColor.rgb=paintedLake();`)},h.customProgramCacheKey=()=>"festival-lake",{material:h,time:c,tree(d,f,m){const[v,g]=Hl(d);o.fillStyle=a(5.7*f,m?90:220,103),o.beginPath(),o.ellipse(v,g,2.8*f,2.3*f,0,0,2*Math.PI),o.fill(),l.needsUpdate=!0}}}const Sp=new URL("../../monster-rise/assets/",location.href),[Xl,ql]=wa(Ng.slice(0,2)),[$l,jl]=wa(Ng.slice(2)),rb=(i,e)=>i>=Xl&&i<=$l&&e>=ql&&e<=jl;function wp(i){return Math.max(...i.map(e=>e[0]))>=Xl&&Math.min(...i.map(e=>e[0]))<=$l&&Math.max(...i.map(e=>e[1]))>=ql&&Math.min(...i.map(e=>e[1]))<=jl}function sb(i,e,t,n){let r=!1;for(let s=0,o=t.length-1;s<t.length;o=s++){const[a,l]=t[o],[c,u]=t[s],h=c-a,d=u-l,f=h*h+d*d;if(f>0){const m=Math.max(0,Math.min(1,((i-a)*h+(e-l)*d)/f));if(Math.hypot(i-a-h*m,e-l-d*m)<n)return!0}l>e!=u>e&&i<a+h*(e-l)/d&&(r=!r)}return r}function ob(i){const[e,t,n,r]=Ug,s=2.35,o=Math.floor((n-e)/s)+1,a=Math.floor((r-t)/s)+1,l=Array.from({length:o*a},(f,m)=>new C(..._r(...wa([e+m%o*s,t+Math.floor(m/o)*s])))),c=Uint8Array.from(l,f=>!i(f)),u=new Array(l.length),h=[[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]];function d(f){if(u[f])return u[f];const m=f%o,v=Math.floor(f/o);return u[f]=h.map(([g,p])=>[m+g,v+p]).filter(([g,p])=>g>=0&&g<o&&p>=0&&p<a).map(([g,p])=>p*o+g)}return{nodes:l,open:c,adjacent:d}}async function ab(){const[i,e]=await Promise.all([fetch(new URL("campus.json?v=festival-roofs-1",Sp)).then(p=>{if(!p.ok)throw new Error("无法载入 D 区场景索引。");return p.json()}),fetch(new URL("campus.bin.gz",Sp))]);if(!e.ok||!e.body)throw new Error("无法载入 D 区场景模型。");const t=await new Response(e.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),n=new DataView(t),{bounds:r,buildings:s,chunks:o}=i,a=r.maxX-r.minX+1,l=r.maxZ-r.minZ+1,c=s.filter(p=>wp(p.outline)),u=c.map(p=>{const{outline:M}=p;return{outline:M,minX:Math.min(...M.map(y=>y[0])),maxX:Math.max(...M.map(y=>y[0])),minZ:Math.min(...M.map(y=>y[1])),maxZ:Math.max(...M.map(y=>y[1]))}});function h(p,M){const y=p-r.minX,_=M-r.minZ,A=Math.floor(y),E=Math.floor(_);if(A<0||A>=a-1||E<0||E>=l-1)return null;const w=(N,F)=>n.getInt16((F*a+N)*2,!0),P=w(Math.round(y),Math.round(_));if(P===-32768)return null;const x=[w(A,E),w(A+1,E),w(A,E+1),w(A+1,E+1)];if(x.includes(-32768)||Math.max(...x)-Math.min(...x)>140)return P/100;const S=y-A,R=_-E;return((x[0]*(1-S)+x[1]*S)*(1-R)+(x[2]*(1-S)+x[3]*S)*R)/100}function d(p,M,y){const[_,A]=Kw(p,M),[E,w,P,x]=Ug;return _<E||_>P||A<w||A>x||h(p,M)===null?!0:u.some(({outline:S,minX:R,maxX:N,minZ:F,maxZ:V})=>p>=R-y&&p<=N+y&&M>=F-y&&M<=V+y&&sb(p,M,S,y))}const f={normal:new C(0,0,1),forward:new C(0,1,0),contact(p,M){if(p.z<.75)return new C(1,0,0);const[y,_]=Hl(p),A=M/Qi;if(!d(y,_,A))return null;for(const E of[.38,.8,1.45])for(const[w,P]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const x=y+w*E,S=_+P*E;if(!d(x,S,A))return Tt(p,new C(..._r(x,S)))}return Tt(p,this.normal)}},m=p=>Go(h(...Hl(p))??5.7),v=ib(c,[Xl,ql,$l,jl]);function g(p,M){const y=Ke({color:16777215,bands:3,vertexColors:!0,side:vt,cache:!1}),_=new Wt({side:vt});_.onBeforeCompile=N=>{N.vertexShader=`attribute vec3 festivalPane; varying vec3 pane;
`+N.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 pane=festivalPane;`),N.fragmentShader=`varying vec3 pane;
`+zw()+`
`+N.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
 diffuseColor.rgb=festivalWindow(pane.xy,floor(pane.z+.5));`)},_.customProgramCacheKey=()=>"festival-fret-window";function A(N,F,V){const H=Ke({color:N,side:vt,cache:!1}),L=H.onBeforeCompile;return H.onBeforeCompile=function(k,D){L.call(this,k,D),k.vertexShader=`attribute vec2 paintChart; varying vec2 chart;
`+k.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 chart=paintChart;`),k.fragmentShader=`varying vec2 chart;
`+F+`
`+k.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
 diffuseColor.rgb*=`+V+"(chart);")},H.customProgramCacheKey=()=>V,H}const E=A(et.paving,Xw(),"stoneWash"),w=A(et.tile,Hw(),"tileWash"),P=[],x=new Oe;let S=a*l*2;for(const{key:N,triangles:F}of o){const[V,H,L]=N.split("/"),k=Number(H),D=Number(L);if(!(V==="building"?wp(s[k].outline):k*48<=$l&&(k+1)*48>=Xl&&D*48<=jl&&(D+1)*48>=ql)){S+=F*21;continue}const q=[],ne=[],ce=[],Me=[],le=[],ue=[],Y=[];for(let ee=0;ee<F;ee++,S+=21){const oe=[0,6,12].map(B=>[0,2,4].map(X=>n.getInt16(S+B+X,!0)/16));if(V!=="building"&&!rb(oe.reduce((B,X)=>B+X[0],0)/3,oe.reduce((B,X)=>B+X[2],0)/3))continue;const fe=n.getUint8(S+18)/255,ge=n.getUint8(S+19)/255,Pe=n.getUint8(S+20)/255;let Te=!1,O=!1;if(V==="building"){const[[B,X,W],[U,K,te],[se,Re,Be]]=oe,T=new C((K-X)*(Be-W)-(te-W)*(Re-X),(te-W)*(se-B)-(U-B)*(Be-W),(U-B)*(Re-X)-(K-X)*(se-B)).normalize();if(Te=Math.abs(T.y)<.55&&Pe>fe*1.16&&ge>fe*1.1&&fe<.56,Te)for(const b of kw(oe,T.x,T.z))Me.push(...b);else x.setHex(Bw(et,fe,ge,Pe,Math.abs(T.y)>.76&&X>10))}else if(n.getUint8(S+18)===75&&n.getUint8(S+19)===147&&n.getUint8(S+20)===156){for(const[B,X,W]of oe)Y.push(..._r(B,W).map(U=>U*Go(X)));continue}else O=fe>.68&&fe<.82&&ge/fe>.935&&ge/fe<.99&&Pe/fe>.866&&Pe/fe<.927&&oe.every(B=>Math.abs(B[1]-oe[0][1])<.48),x.setRGB(fe,ge,Pe,en);for(const[B,X,W]of oe){const U=Go(X);(Te?ce:O?le:q).push(..._r(B,W).map(K=>K*U)),O?ue.push(B,W):Te||ne.push(x.r,x.g,x.b)}}for(const[ee,oe,fe,ge,Pe]of[[q,"color",3,ne,y],[ce,"festivalPane",3,Me,_],[le,"paintChart",2,ue,E],[Y,null,0,null,v.material]]){if(!ee.length)continue;const Te=new gt;Te.setAttribute("position",new ut(ee,3)),oe&&Te.setAttribute(oe,new ut(ge,fe)),Te.computeVertexNormals();const O=new De(Te,Pe);O.name="district-d/"+N+"/"+oe,O.receiveShadow=Pe!==_,O.castShadow=V==="building",p.add(O),V==="building"&&P.push(O)}}const R=new Map;for(const N of i.festivalRoofs||[]){const[F,V]=N.outline[0],H=Math.floor(F/96)+","+Math.floor(V/96);R.has(H)||R.set(H,new Map);const L=R.get(H);nb(N,(k,...D)=>{const G=k==="tile"?w:k==="paving"?E:y;L.has(G)||L.set(G,{pos:[],paint:[]});const{pos:q,paint:ne}=L.get(G);G===y&&x.setHex(et[k]);for(const[ce,Me,le,ue,Y]of D)q.push(..._r(ce,le).map(ee=>ee*Go(Me))),G===y?ne.push(x.r,x.g,x.b):G===w?ne.push(ue,Y):ne.push(ce,le)},M)}for(const[N,F]of R)for(const[V,{pos:H,paint:L}]of F){const k=new gt,D=V===y;k.setAttribute("position",new ut(H,3)),k.setAttribute(D?"color":"paintChart",new ut(L,D?3:2)),k.computeVertexNormals();const G=new De(k,V);G.name="festival-roof/"+N,G.castShadow=G.receiveShadow=!0,p.add(G),P.push(G)}return P}return{attach:g,footprint:f,sampleRadius:m,water:v,hangings:s.flatMap(Fw)}}const lb=new dc(-1,1,1,-1,0,1);class cb extends gt{constructor(){super(),this.setAttribute("position",new ut([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ut([0,2,0,0,2,0],2))}}const ub=new cb;class hb{constructor(e){this._mesh=new De(ub,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,lb)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}function db(i,e){return i==="low"?{pixelBudget:9e5,shadowSize:1024}:i==="standard"?{pixelBudget:46e5,shadowSize:2048}:e?{pixelBudget:21e5,shadowSize:1024}:{pixelBudget:83e5,shadowSize:2048}}function fb(i,e,t,n,r){const s=Math.max(1,Math.min(t||1,2)),o=r||Math.max(1.5,s),a=Math.min(o,Math.sqrt(n/(i*e)));return{scale:a,outputScale:Math.min(s,a),width:Math.max(2,Math.floor(i*a)),height:Math.max(2,Math.floor(e*a))}}const pb=new C(-28,42,25),Gg=pb.clone().normalize(),mb=new C().crossVectors(new C(0,1,0),Gg).normalize();new C().crossVectors(Gg,mb);function gb(i,e){i.shadow.mapSize.x===e&&i.shadow.mapSize.y===e||(i.shadow.mapSize.set(e,e),i.shadow.map?.dispose(),i.shadow.map=null,i.shadow.needsUpdate=!0)}function vb(i,e,t,n){const r=new C().crossVectors(t,n).normalize(),s=t.clone().multiplyScalar(42).addScaledVector(n,22).addScaledVector(r,-28);i.target.position.copy(e),i.position.copy(e).add(s),i.shadow.camera.up.copy(t)}const Rd={uniforms:{tDiffuse:{value:null},tDepth:{value:null},uTexel:{value:new me},uNear:{value:.25},uFar:{value:600},uInk:{value:new Oe(It.ink)},uThickness:{value:1.35},uSens:{value:.0042},uConcave:{value:.026},uConcaveAmount:{value:.42},uFadeStart:{value:50},uFadeEnd:{value:138},uStrength:{value:1},uSkyDepth:{value:420}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4( position.xy, 0.0, 1.0 );
    }
  `,fragmentShader:`
    #include <packing>
    uniform sampler2D tDiffuse;
    uniform sampler2D tDepth;
    uniform vec2 uTexel;
    uniform float uNear, uFar;
    uniform vec3 uInk;
    uniform float uThickness, uSens, uConcave, uConcaveAmount;
    uniform float uFadeStart, uFadeEnd, uStrength, uSkyDepth;
    varying vec2 vUv;

    float linearDepth( vec2 uv ) {
      float d = texture2D( tDepth, uv ).x;
      return -perspectiveDepthToViewZ( d, uNear, uFar );
    }

    void main() {
      vec3 col = texture2D( tDiffuse, vUv ).rgb;

      vec2 t = uTexel * uThickness;
      float dc = linearDepth( vUv );

      if ( dc > uSkyDepth ) {
        // pure sky: nothing to ink
        gl_FragColor = vec4( col, 1.0 );
        return;
      }

      float dl = linearDepth( vUv - vec2( t.x, 0.0 ) );
      float dr = linearDepth( vUv + vec2( t.x, 0.0 ) );
      float du = linearDepth( vUv + vec2( 0.0, t.y ) );
      float dd = linearDepth( vUv - vec2( 0.0, t.y ) );

      // second difference of linear depth, normalised by distance
      float sx = ( dl + dr - 2.0 * dc ) / dc;
      float sy = ( du + dd - 2.0 * dc ) / dc;

      float convex  = max( 0.0,  sx ) + max( 0.0,  sy );
      float concave = max( 0.0, -sx ) + max( 0.0, -sy );

      float edge = smoothstep( uSens * 0.32, uSens, convex );
      edge = max( edge, smoothstep( uConcave, uConcave * 3.4, concave ) * uConcaveAmount );

      // let the background dissolve into the haze instead of getting busy
      edge *= 1.0 - smoothstep( uFadeStart, uFadeEnd, dc );
      edge *= uStrength;

      // ink keeps a whisper of the underlying hue so it never looks pasted on
      vec3 line = mix( uInk, col * 0.42, 0.22 );
      gl_FragColor = vec4( mix( col, line, clamp( edge, 0.0, 1.0 ) ), 1.0 );
    }
  `},_b={uniforms:{tDiffuse:{value:null},uShadowTint:{value:new Oe(12955852)},uLightTint:{value:new Oe(16774111)},uSaturation:{value:1.06},uLift:{value:.021},uVignette:{value:.065},uWarmth:{value:.05}},vertexShader:Rd.vertexShader,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform vec3 uShadowTint, uLightTint;
    uniform float uSaturation, uLift, uVignette, uWarmth;
    varying vec2 vUv;

    vec3 linearToSRGB( vec3 c ) {
      return mix( c * 12.92, 1.055 * pow( max( c, vec3( 0.0031308 ) ), vec3( 1.0 / 2.4 ) ) - 0.055,
                  step( 0.0031308, c ) );
    }

    void main() {
      vec3 c = texture2D( tDiffuse, vUv ).rgb;
      float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );

      // split-tone: cool violet in the darks, warm paper white in the lights
      float k = smoothstep( 0.02, 0.55, l );
      c *= mix( uShadowTint, uLightTint, k );

      // gentle overall warmth, like late afternoon light through blossom
      c += vec3( uWarmth, uWarmth * 0.45, 0.0 ) * l * 0.35;

      // keep shadows readable -- never crushed to black
      c = c + uLift * ( 1.0 - k );

      c = mix( vec3( l ), c, uSaturation );

      float r = length( vUv - 0.5 ) * 1.42;
      c *= 1.0 - uVignette * pow( clamp( r, 0.0, 1.0 ), 2.6 );

      gl_FragColor = vec4( linearToSRGB( max( c, vec3( 0.0 ) ) ), 1.0 );
    }
  `},xb={uniforms:{tDiffuse:{value:null},uTexel:{value:new me}},vertexShader:Rd.vertexShader,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform vec2 uTexel;
    varying vec2 vUv;

    float luma( vec3 c ) { return dot( c, vec3( 0.299, 0.587, 0.114 ) ); }

    void main() {
      vec3 cM = texture2D( tDiffuse, vUv ).rgb;
      vec3 cNW = texture2D( tDiffuse, vUv + vec2( -uTexel.x, -uTexel.y ) ).rgb;
      vec3 cNE = texture2D( tDiffuse, vUv + vec2(  uTexel.x, -uTexel.y ) ).rgb;
      vec3 cSW = texture2D( tDiffuse, vUv + vec2( -uTexel.x,  uTexel.y ) ).rgb;
      vec3 cSE = texture2D( tDiffuse, vUv + vec2(  uTexel.x,  uTexel.y ) ).rgb;

      float lM = luma( cM ), lNW = luma( cNW ), lNE = luma( cNE ),
            lSW = luma( cSW ), lSE = luma( cSE );
      float lMin = min( lM, min( min( lNW, lNE ), min( lSW, lSE ) ) );
      float lMax = max( lM, max( max( lNW, lNE ), max( lSW, lSE ) ) );

      // Preserve low-contrast face/clothing detail; filter visible edges only.
      if ( lMax - lMin < max( 0.0312, lMax * 0.125 ) ) {
        gl_FragColor = vec4( cM, 1.0 );
        return;
      }

      vec2 dir = vec2(
        -( ( lNW + lNE ) - ( lSW + lSE ) ),
         ( ( lNW + lSW ) - ( lNE + lSE ) )
      );
      float reduce = max( ( lNW + lNE + lSW + lSE ) * 0.25 * 0.18, 1.0 / 128.0 );
      float rcp = 1.0 / ( min( abs( dir.x ), abs( dir.y ) ) + reduce );
      dir = clamp( dir * rcp, vec2( -8.0 ), vec2( 8.0 ) ) * uTexel;

      vec3 rgbA = 0.5 * (
        texture2D( tDiffuse, vUv + dir * ( 1.0 / 3.0 - 0.5 ) ).rgb +
        texture2D( tDiffuse, vUv + dir * ( 2.0 / 3.0 - 0.5 ) ).rgb );
      vec3 rgbB = rgbA * 0.5 + 0.25 * (
        texture2D( tDiffuse, vUv - dir * 0.5 ).rgb +
        texture2D( tDiffuse, vUv + dir * 0.5 ).rgb );

      float lB = luma( rgbB );
      gl_FragColor = vec4( ( lB < lMin || lB > lMax ) ? rgbA : rgbB, 1.0 );
    }
  `};function hu(i){const e=new si({uniforms:md.clone(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,depthTest:!1,depthWrite:!1});return{quad:new hb(e),mat:e}}class yb{constructor(e,t,n,{pixelBudget:r=46e5}={}){this.renderer=e,this.scene=t,this.camera=n,this.pixelBudget=r,this.size=new me(1,1);const s={type:lo,minFilter:Pn,magFilter:Pn,depthBuffer:!0,stencilBuffer:!1,colorSpace:qi};this.rtScene=new Ri(2,2,s),this.rtScene.depthTexture=new _d(2,2),this.rtScene.depthTexture.format=$s,this.rtScene.depthTexture.type=Ar,this.rtScene.depthTexture.minFilter=cn,this.rtScene.depthTexture.magFilter=cn,this.rtA=new Ri(2,2,{...s,depthBuffer:!1}),this.rtB=new Ri(2,2,{...s,type:mi,depthBuffer:!1});const o=hu(Rd),a=hu(_b),l=hu(xb);this.ink=o,this.grade=a,this.fxaa=l,o.mat.uniforms.tDepth.value=this.rtScene.depthTexture,this.enabled={ink:!0,grade:!0,fxaa:!0}}setSize(e,t){const{scale:n,outputScale:r,width:s,height:o}=fb(e,t,window.devicePixelRatio,this.pixelBudget,this.forceScale);this.scale=n,this.size.set(s,o),this.renderer.setPixelRatio(r),this.renderer.setSize(e,t,!0),this.rtScene.setSize(s,o),this.rtA.setSize(s,o),this.rtB.setSize(s,o);const a=new me(1/s,1/o);this.ink.mat.uniforms.uTexel.value.copy(a),this.fxaa.mat.uniforms.uTexel.value.copy(a),this.ink.mat.uniforms.uNear.value=this.camera.near,this.ink.mat.uniforms.uFar.value=this.camera.far,this.ink.mat.uniforms.uThickness.value=1.05+.55*n}render(){const e=this.renderer;e.setRenderTarget(this.rtScene),e.clear(),e.render(this.scene,this.camera);let t=this.rtScene.texture;this.enabled.ink&&(this.ink.mat.uniforms.tDiffuse.value=t,e.setRenderTarget(this.rtA),this.ink.quad.render(e),t=this.rtA.texture);const n=this.enabled.fxaa?this.rtB:null;this.grade.mat.uniforms.tDiffuse.value=t,e.setRenderTarget(n),this.grade.quad.render(e),this.enabled.fxaa&&(this.fxaa.mat.uniforms.tDiffuse.value=this.rtB.texture,e.setRenderTarget(null),this.fxaa.quad.render(e)),e.setRenderTarget(null)}dispose(){[this.rtScene,this.rtA,this.rtB].forEach(e=>e.dispose()),[this.ink,this.grade,this.fxaa].forEach(e=>{e.quad.dispose(),e.mat.dispose()})}}function mc(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),r=new Set(Object.keys(i[0].morphAttributes)),s={},o={},a=i[0].morphTargetsRelative,l=new gt;let c=0;for(let u=0;u<i.length;++u){const h=i[u];let d=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const f in h.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;s[f]===void 0&&(s[f]=[]),s[f].push(h.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(a!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const f in h.morphAttributes){if(!r.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;o[f]===void 0&&(o[f]=[]),o[f].push(h.morphAttributes[f])}if(e){let f;if(t)f=h.index.count;else if(h.attributes.position!==void 0)f=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,u),c+=f}}if(t){let u=0;const h=[];for(let d=0;d<i.length;++d){const f=i[d].index;for(let m=0;m<f.count;++m)h.push(f.getX(m)+u);u+=i[d].attributes.position.count}l.setIndex(h)}for(const u in s){const h=bp(s[u]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;l.setAttribute(u,h)}for(const u in o){const h=o[u][0].length;if(h===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[u]=[];for(let d=0;d<h;++d){const f=[];for(let v=0;v<o[u].length;++v)f.push(o[u][v][d]);const m=bp(f);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;l.morphAttributes[u].push(m)}}return l}function bp(i){let e,t,n,r=-1,s=0;for(let c=0;c<i.length;++c){const u=i[c];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=u.gpuType),r!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=u.count*t}const o=new e(s),a=new Ct(o,t,n);let l=0;for(let c=0;c<i.length;++c){const u=i[c];if(u.isInterleavedBufferAttribute){const h=l/t;for(let d=0,f=u.count;d<f;d++)for(let m=0;m<t;m++){const v=u.getComponent(d,m);a.setComponent(d+h,m,v)}}else o.set(u.array,l);l+=u.count*t}return r!==void 0&&(a.gpuType=r),a}function Mb(i,e=1e-4){e=Math.max(e,Number.EPSILON);const t={},n=i.getIndex(),r=i.getAttribute("position"),s=n?n.count:r.count;let o=0;const a=Object.keys(i.attributes),l={},c={},u=[],h=["getX","getY","getZ","getW"],d=["setX","setY","setZ","setW"];for(let M=0,y=a.length;M<y;M++){const _=a[M],A=i.attributes[_];l[_]=new A.constructor(new A.array.constructor(A.count*A.itemSize),A.itemSize,A.normalized);const E=i.morphAttributes[_];E&&(c[_]||(c[_]=[]),E.forEach((w,P)=>{const x=new w.array.constructor(w.count*w.itemSize);c[_][P]=new w.constructor(x,w.itemSize,w.normalized)}))}const f=e*.5,m=Math.log10(1/e),v=Math.pow(10,m),g=f*v;for(let M=0;M<s;M++){const y=n?n.getX(M):M;let _="";for(let A=0,E=a.length;A<E;A++){const w=a[A],P=i.getAttribute(w),x=P.itemSize;for(let S=0;S<x;S++)_+=`${~~(P[h[S]](y)*v+g)},`}if(_ in t)u.push(t[_]);else{for(let A=0,E=a.length;A<E;A++){const w=a[A],P=i.getAttribute(w),x=i.morphAttributes[w],S=P.itemSize,R=l[w],N=c[w];for(let F=0;F<S;F++){const V=h[F],H=d[F];if(R[H](o,P[V](y)),x)for(let L=0,k=x.length;L<k;L++)N[L][H](o,x[L][V](y))}}t[_]=o,u.push(o),o++}}const p=i.clone();for(const M in i.attributes){const y=l[M];if(p.setAttribute(M,new y.constructor(y.array.slice(0,o*y.itemSize),y.itemSize,y.normalized)),M in c)for(let _=0;_<c[M].length;_++){const A=c[M][_];p.morphAttributes[M][_]=new A.constructor(A.array.slice(0,o*A.itemSize),A.itemSize,A.normalized)}}return p.setIndex(u),p}function Tp(i,e){if(e===Lv)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===Ah||e===Jm){let t=i.getIndex();if(t===null){const o=[],a=i.getAttribute("position");if(a!==void 0){for(let l=0;l<a.count;l++)o.push(l);i.setIndex(o),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}const n=t.count-2,r=[];if(e===Ah)for(let o=1;o<=n;o++)r.push(t.getX(0)),r.push(t.getX(o)),r.push(t.getX(o+1));else for(let o=0;o<n;o++)o%2===0?(r.push(t.getX(o)),r.push(t.getX(o+1)),r.push(t.getX(o+2))):(r.push(t.getX(o+2)),r.push(t.getX(o+1)),r.push(t.getX(o)));r.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const s=i.clone();return s.setIndex(r),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}const Sb=`
  uniform float uThickness;
  uniform vec2 uResolution;
  void main() {
    vec4 mv = modelViewMatrix * vec4( position, 1.0 );
    #ifdef USE_INSTANCING
      mv = modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
    #endif
    vec3 n = normalize( normalMatrix * normal );
    #ifdef USE_INSTANCING
      n = normalize( normalMatrix * mat3( instanceMatrix ) * normal );
    #endif
    vec4 clip = projectionMatrix * mv;
    vec3 clipN = normalize( ( projectionMatrix * vec4( n, 0.0 ) ).xyz );
    vec2 aspect = vec2( uResolution.y / uResolution.x, 1.0 );
    clip.xy += clipN.xy * aspect * uThickness * clip.w * 0.5;
    gl_Position = clip;
  }
`,wb=`
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() { gl_FragColor = vec4( uColor, uOpacity ); }
`,Wg=new me(1920,1080),Xg=new Set;function bb(i,e){Wg.set(i,e),Xg.forEach(t=>t.uniforms.uResolution.value.set(i,e))}const du=new WeakMap;function Tb(i){if(du.has(i))return du.get(i);let e;try{e=Mb(i.clone(),1e-4),e.computeVertexNormals()}catch{e=i.clone()}for(const t of Object.keys(e.attributes))t!=="position"&&t!=="normal"&&e.deleteAttribute(t);return du.set(i,e),e}function Eb(i,{thickness:e=.0038,color:t=It.ink,opacity:n=1}={}){if(!i||!i.geometry)return null;const r=new si({uniforms:{uThickness:{value:e},uColor:{value:new Oe(t)},uOpacity:{value:n},uResolution:{value:Wg.clone()}},vertexShader:Sb,fragmentShader:wb,side:yn,transparent:n<1,depthWrite:!0,fog:!1});Xg.add(r);const s=Tb(i.geometry);let o;return i.isInstancedMesh?(o=new wn(s,r,i.count),o.instanceMatrix=i.instanceMatrix,o.count=i.count):o=new De(s,r),o.castShadow=!1,o.receiveShadow=!1,o.renderOrder=(i.renderOrder||0)-1,o.frustumCulled=i.frustumCulled,i.add(o),o}const Yl=Object.freeze(nn(Zw));function Wo(i,e){const t=qt(Yl.lat,Yl.lon),n=Tt(t,new C(0,1,0)),s=new C(1,0,0).applyQuaternion(ir(t,n)).multiplyScalar(i).addScaledVector(n,e),o=s.length();return kg(o?t.multiplyScalar(Math.cos(o/gi)).addScaledVector(s,Math.sin(o/gi)/o):t)}const On="garden-2",Cd=Object.freeze([2,1]),Ep=Object.freeze(["林口","溪流","古樱","山石"]),gc=Object.freeze([{id:"photo",label:"查看旧照片",...nn(jw),height:1.15},{id:"trail",label:"辨认双生樱",...nn(Yw),height:1.1},{id:"fox-left",label:"转动左石狐",...Wo(-2,1.5),height:1},{id:"fox-right",label:"转动右石狐",...Wo(2,1.5),height:1},{id:"mural",label:"查看复色墙绘",...Wo(0,-3.3),height:1.35},{id:"gate",label:"打开竹篱侧门",...Wo(5.4,0),height:1.1}].map(i=>Object.freeze(i))),Bh=Object.freeze(Wo(0,-.8)),$t=gi,qg="sakura-lantern-district-d-save-v1",kh="sakura-lantern-district-d-qa-save-v1",ba=2.2,Jo=Object.freeze({...nn(qw),bearing:90}),xr=Object.freeze({id:"starter-candle",label:"拾起春烛",...nn($w),height:.65}),zh=Object.freeze([{id:"river",name:"河畔桥头",...nn(hi["river-1"])},{id:"market",name:"花见商店街",...nn(hi["market-1"])},{id:"garden",name:"樱林祭典小院",...nn(hi["garden-1"])},{id:"shrine",name:"桜守神社",...nn(hi.shrine)}].map(Object.freeze)),Xn=Object.freeze([{id:"tutorial",label:"春灯",district:"river",...nn(hi.tutorial)},{id:"river-1",label:"桥头灯",district:"river",...nn(hi["river-1"])},{id:"river-2",label:"河岸灯",district:"river",...nn(hi["river-2"])},{id:"market-1",label:"巷口灯",district:"market",...nn(hi["market-1"])},{id:"market-2",label:"街尾灯",district:"market",...nn(hi["market-2"])},{id:"garden-1",label:"庭院灯",district:"garden",...nn(hi["garden-1"])},{id:"garden-2",label:"隐樱灯",district:"garden",...Bh},{id:"shrine",label:"古樱灯",district:"shrine",...nn(hi.shrine)}].map(Object.freeze));function Ap(){const i=new Fe;i.name="spring-candle";const e=new De(new rn(.055,.065,.32,10),new Tr({color:16770737,roughness:.85}));e.position.y=.16,i.add(e);const t=new De(new rn(.057,.06,.055,10),new Tr({color:13470340}));t.position.y=.1,i.add(t);const n=new De(new rn(.009,.009,.05,5),new Wt({color:7623746}));n.position.y=.34,i.add(n);const r=new De(new oi(.048,10,8),new Wt({color:16764274}));r.name="candle-flame",r.position.y=.4,r.scale.set(.8,1.65,.8),i.add(r);const s=new De(new oi(.025,8,6),new Wt({color:16775908}));return s.position.y=-.01,r.add(s),i.userData.flame=r,i}function Ab(i,e=()=>$t){const t=new Fe;t.name="spring-candles",t.userData.dynamic=!0,i.add(t);const n=qt(xr.lat,xr.lon),r=n.clone().multiplyScalar(e(n)),s=Ap();s.scale.setScalar(1.6),t.add(s);const o={...xr,normal:n,position:r,focus:r.clone().addScaledVector(n,xr.height)},a=[];let l=0;function c(){for(const h of a)u(h.candle);a.length=0}function u(h){h.removeFromParent(),h.traverse(d=>{d.geometry?.dispose(),d.material?.dispose()})}return{group:t,interaction:o,sync(h,{instant:d=!1}={}){s.visible=!h?.starterCandle&&!h?.lit?.includes("tutorial"),d&&c()},burst(h,d,f=0){const m=h.clone().normalize(),v=Tt(m),g=new C().crossVectors(v,m).normalize();for(let p=0;p<d;p++){const M=Ap();M.scale.setScalar(1.35),M.visible=!1,t.add(M);const y=p*Math.PI*2/d+.3;a.push({candle:M,from:h.clone(),up:m,tangent:v,right:g,at:l+f+p*.09,angle:y,orientation:ir(m,v),gatherFrom:null})}},update(h,d){l+=h,s.position.copy(r).addScaledVector(n,.28+Math.sin(l*2)*.07),s.quaternion.copy(ir(n,Tt(n))),s.rotateY(Math.sin(l)*.15);for(let f=a.length-1;f>=0;f--){const m=a[f],v=l-m.at;if(v<0)continue;if(v>=2.1){u(m.candle),a.splice(f,1);continue}m.candle.visible=!0;const g=Math.min(1,v/1.1);if((v<=1.1||!m.gatherFrom)&&(m.candle.position.copy(m.from).addScaledVector(m.up,Math.sin(g*Math.PI)*1.4+g*.2).addScaledVector(m.right,Math.cos(m.angle)*g*.75).addScaledVector(m.tangent,Math.sin(m.angle)*g*.75),v>1.1&&(m.gatherFrom=m.candle.position.clone())),m.gatherFrom&&d){const p=Math.min(1,(v-1.1)/1),M=d.clone().addScaledVector(d.clone().normalize(),1);m.candle.position.lerpVectors(m.gatherFrom,M,p*p),m.candle.scale.setScalar(1.35*(1-.85*p))}m.candle.quaternion.copy(m.orientation).multiply(new Je().setFromAxisAngle(new C(0,1,0),v*3))}},snapshot:()=>({starterVisible:s.visible,drops:a.filter(h=>h.candle.visible).length})}}function Rb(i){let e=i>>>0;return function(){e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}function mo(i){const e=Rb(i);return{next:e,range:(t,n)=>t+(n-t)*e(),int:(t,n)=>Math.floor(t+(n-t+1)*e()),pick:t=>t[Math.floor(e()*t.length)%t.length],chance:t=>e()<t,sign:()=>e()<.5?-1:1}}function Pd(i){let e=i.map(({geometry:s,matrix:o})=>{const a=s.clone();return o&&a.applyMatrix4(o),a});const t=e.filter(s=>s.index).length;t>0&&t<e.length&&(e=e.map(s=>{if(!s.index)return s;const o=s.toNonIndexed();return s.dispose(),o}));const n=e.reduce((s,o)=>s.filter(a=>o.attributes[a]!==void 0),Object.keys(e[0].attributes));for(const s of e)for(const o of Object.keys(s.attributes))n.includes(o)||s.deleteAttribute(o);const r=mc(e,!1);return e.forEach(s=>s.dispose()),r}const Cb=new Ye,Rp=new Je,Cp=new vn,Pp=new C,Ip=new C;function tn(i=0,e=0,t=0,n=0,r=0,s=0,o=1,a=1,l=1){return Pp.set(i,e,t),Cp.set(n,r,s),Rp.setFromEuler(Cp),Ip.set(o,a,l),Cb.clone().compose(Pp,Rp,Ip)}function it(i,e,t,n,r=0,s=0,o=0){const a=new De(new ri(i,e,t),n);return a.position.set(r,s,o),a}function Mt(i,e,t,n,r,s=0,o=0,a=0){const l=new De(new rn(i,e,t,n),r);return l.position.set(s,o,a),l}const Kt=i=>Ke({color:i,bands:3,tint:9793157,side:vt}),Lp=i=>new C(...i);function $r(i,e,t,n,r,s=6){const o=Lp(e),a=Lp(t).sub(o),l=Mt(n,n,a.length(),s,Kt(r));l.position.copy(o).addScaledVector(a,.5),l.quaternion.setFromUnitVectors(new C(0,1,0),a.normalize()),i.add(l)}const yr=[[0,0],[-.32,.28],[-.47,.54],[-.49,.74],[-.38,.92],[-.15,.99],[0,.88],[.16,1],[.36,.94],[.47,.76],[.46,.55],[.3,.28]];let ws;function $g(){if(ws)return ws;const i=[];for(let e=0;e<5;e++){const t=e*Math.PI*2/5,n=Math.sin(t),r=Math.cos(t),s=1+.055*Math.sin(e*2.4),o=1+.075*Math.cos(e*1.7),a=([l,c])=>[l*o*r+c*s*n,c*s*r-l*o*n,0];for(let l=0;l<yr.length;l++)i.push(...a([0,.39]),...a(yr[(l+1)%yr.length]),...a(yr[l]))}return ws=new gt,ws.setAttribute("position",new ut(i,3)),ws.computeVertexNormals(),ws}function Pb(){const i=[],e=([n,r])=>[n*.12,(r-.5)*.17,(n*n+.14*r)*.045];for(let n=0;n<yr.length;n++)i.push(...e([0,.39]),...e(yr[(n+1)%yr.length]),...e(yr[n]));const t=new gt;return t.setAttribute("position",new ut(i,3)),t.computeVertexNormals(),t}function Ib(){const i=new Fe,e=new an(1,0);function t(n,r,s,o,a,l,c,u){const h=new De(e,Kt(u));h.position.set(n,r,s),h.scale.set(o,a,l),h.rotation.y=c,i.add(h)}for(const[n,[r,s,o]]of[[-.62,.18,.75],[.17,.23,.61],[.7,-.17,.49],[-.64,-.37,.43],[-1.09,-.16,.31]].entries())t(r,.09,s,o,.24+o*.13,o*.62,n*1.8,[et.jade,7505253,8884586][n%3]),t(r-.11,.17,s+.12,o*.58,.25,o*.53,n*.8,10003317);t(.43,.09,.55,.34,.19,.2,.7,11838372),t(.8,.07,.42,.23,.13,.14,1.8,14139821);for(const[n,[r,s,o]]of[[-.94,.33,.14],[-.68,.38,.32],[-.54,.34,.38],[.46,.29,-.14],[.66,.35,-.11]].entries()){const a=new De($g(),Kt(n%2?et.blush:et.blossomLight));a.position.set(r,s,o),a.rotation.set(-1.15,.23,n*1.4),a.scale.setScalar(.085+.021*(n%3)),i.add(a)}return i}function vc(i,e,t,n,r,s,o){const a=new De($g(),Kt(s));a.scale.setScalar(r),a.position.set(e,t,n),i.add(a);const l=new De(new xd(r*.2,8),Kt(o));l.position.set(e,t,n+.003),i.add(l)}function Id(i,e,t){for(const n of[-1,1]){const r=new Fe;r.position.z=t*n,r.rotation.y=n<0?Math.PI:0,e(r),i.add(r)}}function Vh({x:i=0,y:e=0,z:t=0,r:n=.3,drop:r=.2,variant:s=0,lit:o=!1}){const a=new Fe,l=2.02*n,c=8,u=Math.PI/8,h=[[.62,0],[.97,.18],[1,.33],[1,1.66],[.96,1.83],[.62,2.02]],d=new De(new Sd(h.slice().reverse().map(([v,g])=>new me(v*n,-g*n)),c,u),Zt({color:o?et.silk:11243914,side:vt,cache:!1}));d.name="festivalSilk",a.add(d),a.userData.glow=d.material;const f=Kt(et.gold),m=Kt(et.oxblood);for(const v of[0,l])a.add(Mt(.72*n,.72*n,.15*n,8,m,0,-v,0)),a.add(Mt(.76*n,.76*n,.055*n,8,f,0,-v+.033*n,0));for(let v=0;v<c;v++){const g=u+v*Math.PI/4,p=Math.sin(g),M=Math.cos(g);for(const[y,_,A,E]of[[.64,0,1,.29],[1,.29,1,1.68],[1,1.68,.64,2.02]])$r(a,[p*y*n,-_*n,M*y*n],[p*A*n,-E*n,M*A*n],n*.031,et.bronze,4)}return Id(a,v=>{if(s%2===0)vc(v,0,-.95*n,0,.3*n,et.lacquer,et.oxblood);else{const g=it(n*.37,n*.37,n*.018,Kt(et.lacquer),0,-.96*n,0);g.rotation.z=Math.PI/4,v.add(g);const p=it(.15*n,.15*n,.024*n,f,0,-.96*n,.012*n);v.add(p)}},n*.931),a.add(Mt(.023,.023,r,5,m,0,r/2,0)),a.add(Mt(.05*n,.09*n,.23*n,6,f,0,-l-.13*n,0)),a.add(Mt(.085*n,.16*n,.46*n,7,Kt(et.cinnabar),0,-l-.46*n,0)),a.position.set(i,e,t),a}function Lb(i,e,t,n){const r=[et.ridge,et.tile,7038851].map(Kt),s=[-1,-.84,-.58,0,.58,.84,1],o=[0,.34,.7,1],a=[[],[],[]],l=(c,u,h)=>[c*(e/2-(1-u)*.62),t+.7*(1-u)**1.6+.46*Math.abs(c)**5*(.37+.63*u),h*u*n/2];for(const c of[-1,1]){for(let u=0;u<s.length-1;u++)for(let h=0;h<3;h++){const d=l(s[u],o[h],c),f=l(s[u+1],o[h],c),m=l(s[u+1],o[h+1],c),v=l(s[u],o[h+1],c),g=c>0?[d,v,f,f,v,m]:[d,f,v,f,m,v];a[h].push(...g.flat())}for(let u=0;u<s.length-1;u++)$r(i,l(s[u],1,c),l(s[u+1],1,c),.065,et.gold);for(let u=-8;u<=8;u++)for(let h=0;h<3;h++)$r(i,l(u/8,o[h],c),l(u/8,o[h+1],c),.023,et.ridge,5)}for(const c of[-1,1]){const u=l(c,0,1);a[0].push(...u,...l(c,1,-1),...l(c,1,1));for(const h of[-1,1])for(let d=0;d<3;d++)$r(i,l(c,o[d],h),l(c,o[d+1],h),.052,et.gold)}for(let c=0;c<s.length-1;c++)$r(i,l(s[c],0,1),l(s[c+1],0,1),.068,et.gold);for(let c=0;c<3;c++){const u=new gt;u.setAttribute("position",new ut(a[c],3)),u.computeVertexNormals();const h=new De(u,r[c]);h.castShadow=!0,i.add(h)}}function Db(){const i=new Fe,e=Kt(et.lacquer),t=Kt(et.oxblood),n=Kt(et.gold);for(const r of[-2.86,2.86]){i.add(Mt(.42,.48,.28,8,Kt(et.stone),r,.14,0),Mt(.295,.37,.17,8,Kt(et.bronze),r,.36,0)),i.add(Mt(.2,.245,3.56,12,e,r,2.14,0));for(const s of[.52,3.05,3.49])i.add(Mt(.25,.25,.075,12,n,r,s,0));for(const[s,o,a,l,c]of[[.82,.19,.6,3.41,t],[1.13,.14,.79,3.58,n],[1.48,.17,.88,3.73,e]])i.add(it(s,o,a,c,r,l,0))}i.add(it(6.65,.32,.43,t,0,3.3,0),it(6.9,.11,.53,n,0,3.49,0),it(7.05,.22,.6,e,0,3.73,0)),i.add(it(1.78,.52,.52,n,0,3.34,0),it(1.65,.42,.57,Kt(et.jade),0,3.34,0)),Id(i,r=>{vc(r,0,3.34,0,.19,et.giltLight,et.lacquer);for(const s of[-1,1])for(const o of[.32,.54,.72]){const a=it(.09,.09,.015,n,s*o,3.34,.005);a.rotation.z=Math.PI/4,r.add(a)}},.295),Lb(i,8.04,3.84,1.95);for(const[r,s]of[-2.08,2.08].entries())i.add(Vh({x:s,y:2.91,r:.32,drop:.25,variant:r,lit:!0}));return i}function Nb(){const i=new Fe,e=Kt(et.lacquer),t=Kt(et.oxblood),n=Kt(et.gold);i.add(it(2.16,7.55,.075,t,0,3.8,0),it(1.96,7.35,.09,e,0,3.8,.004));for(const r of[-.91,.91])i.add(it(.055,7.12,.105,n,r,3.8,0));for(const r of[.35,7.24])i.add(it(1.87,.055,.105,n,0,r,0));for(const r of[.12,7.58])$r(i,[-1.21,r,.035],[1.21,r,.035],.064,et.bronze);vc(i,0,3.85,.068,.65,et.giltLight,et.cinnabar);for(const r of[-1,1])for(const s of[-1,1]){const o=[[0,.51],[.18,.71],[.44,.77],[.66,.98],[.66,1.22],[.45,1.4],[.24,1.37],[.17,1.19],[.29,1.1],[.4,1.15]],a=([l,c])=>[s*l,3.85+r*c,.094];for(let l=1;l<o.length;l++)$r(i,a(o[l-1]),a(o[l]),.042,et.giltLight,5)}for(const r of[1.04,6.56]){const s=it(.42,.42,.025,n,0,r,.063);s.rotation.z=Math.PI/4,i.add(s);const o=it(.235,.235,.032,t,0,r,.073);o.rotation.z=Math.PI/4,i.add(o)}return i}function Ub(){const i=new Fe,e=Kt(et.oxblood),t=Kt(et.gold);i.add(Mt(.12,.17,.24,8,Kt(et.stone),0,.12,0),Mt(.056,.072,3.35,8,e,0,1.9,0)),i.add(it(1.42,.064,.076,t,.54,3.49,0),it(.77,1.91,.036,Kt(et.lacquer),.62,2.43,0));for(const n of[.255,.985])i.add(it(.027,1.77,.05,t,n,2.43,0),it(.039,.21,.046,e,n,3.41,0)),i.add(Mt(.018,.036,.16,5,t,n,1.4,0));for(const n of[1.6,3.25])i.add(it(.72,.029,.05,t,.62,n,0));return Id(i,n=>{vc(n,.62,2.55,.002,.285,et.giltLight,et.lacquer);for(const r of[1.91,3.01]){const s=it(.111,.111,.014,t,.62,r,.004);s.rotation.z=Math.PI/4,n.add(s)}},.029),i}const Ob=[It.blossomLight,It.blossom,It.blossomDeep],fu=[];function Fb(i){if(fu[i])return fu[i];const e=Ke({color:Ob[i],bands:"soft",tint:[14861266,14201542,13212858][i],cache:!1}),t=e.onBeforeCompile;return e.onBeforeCompile=function(n,r){t.call(this,n,r),n.vertexShader=`varying vec3 flowerSurface;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vec4 sprayPoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        sprayPoint=instanceMatrix*sprayPoint;
      #endif
      sprayPoint=modelMatrix*sprayPoint;
      flowerSurface=vec3(sprayPoint.x,sprayPoint.z,-sprayPoint.y);`),n.fragmentShader=`varying vec3 flowerSurface;
`+Gw()+`
`+n.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
 diffuseColor.rgb=flowerWash(diffuseColor.rgb,flowerSurface);`)},e.customProgramCacheKey=()=>"sakura-flower-wash-"+i,fu[i]=e}const Mr=Math.PI*2,Dp=new C(0,0,1);function no(i){const e=new gt;return e.setAttribute("position",new ut(i,3)),e.computeVertexNormals(),e}const Bb=[[-.59,.04,.07,.51],[.52,-.06,.14,.49],[.13,.05,.54,.48],[-.21,.41,-.13,.48],[.25,.21,-.43,.44],[-.37,-.2,-.4,.37],[.08,-.31,.12,.43]].map(([i,e,t,n])=>({direction:new C(i,e,t).normalize(),size:n}));function Ld(i){let e=0;for(const{direction:t,size:n}of Bb)e=Math.max(e,n*Math.exp(-4.8*(1-i.dot(t))));return .53+e}function jg(i,e){const t=new oi(1,i,e),n=t.attributes.position,r=new C;for(let s=0;s<n.count;s++)r.fromBufferAttribute(n,s).normalize(),r.multiplyScalar(Ld(r)),n.setXYZ(s,r.x,r.y,r.z);return t.computeVertexNormals(),t}function kb(){const i=[],e=[];for(let t=0;t<5;t++){const n=t*Mr/5,r=Math.sin(n),s=Math.cos(n),o=(c,u,h)=>[c*s+u*r,u*s-c*r,h],a=o(0,0,0),l=[o(-.42,.44,.08),o(-.49,.72,.18),o(-.29,.96,.26),o(-.08,1,.28),o(.01,.88,.24),o(.2,.99,.32),o(.42,.87,.23),o(.46,.57,.13)];for(let c=0;c<l.length-1;c++)i.push(...a,...l[c+1],...l[c]);e.push(...o(-.075,0,.044),...o(.065,.04,.056),...o(.08,.41,.17))}return{petals:no(i),pollen:no(e)}}const zb=jg(18,8),Vb=jg(11,5),pu=kb();function Hb(){const i=[],e=mo(71),t=10;for(let n=0;n<t;n++){const r=1-2*(n+.5)/t,s=Math.sqrt(1-r*r),o=n*2.39996,a=new C(s*Math.cos(o),r,s*Math.sin(o)),l=new C(a.z,0,-a.x).normalize(),c=a.clone().cross(l),u=a.clone().multiplyScalar(Ld(a)*.95),h=e.range(.11,.185),d=e.range(0,Mr),f=[];for(let v=0;v<25;v++){const g=Mr*v/25+d,p=h*[.65,.94,1,.91,.99][v%5];f.push(u.clone().addScaledVector(l,p*Math.cos(g)).addScaledVector(c,p*Math.sin(g)).addScaledVector(a,p*.28).toArray())}const m=u.toArray();for(let v=0;v<f.length;v++)i.push(...m,...f[v],...f[(v+1)%f.length])}return no(i)}const Gb=Hb(),Wb=no([0,0,0,-.24,.44,.06,0,.5,.19,0,.5,.19,-.24,.44,.06,.06,1,0,0,0,0,0,.5,.19,.22,.38,.03,.22,.38,.03,0,.5,.19,.06,1,0]);function Xb(i,e,t,n,r){let s,o=new C(1,0,0);for(const[a,l]of e.entries()){const c=e[Math.min(a+1,e.length-1)].clone().sub(e[Math.max(0,a-1)]).normalize();Math.abs(o.dot(c))>.98&&(Math.abs(c.x)<.8?o.set(1,0,0):o.set(0,0,1)),o.addScaledVector(c,-o.dot(c)).normalize();const u=c.clone().cross(o),h=[];for(let d=0;d<n;d++){const f=d*Mr/n,m=t[a]*(1+.065*Math.cos(3*f+.32*a));h.push(l.clone().addScaledVector(o,m*Math.cos(f)).addScaledVector(u,m*Math.sin(f)).toArray())}if(s)for(let d=0;d<n;d++){const f=(d+1)%n;if(i.push(...s[d],...s[f],...h[d],...s[f],...h[f],...h[d]),r&&(a+d)%3!==0){const m=new C().fromArray(s[d]),v=new C().fromArray(s[f]).sub(m),g=new C().fromArray(h[d]),p=new C().fromArray(h[f]).sub(g),M=v.clone().cross(g.clone().sub(m)).normalize().multiplyScalar(t[a]*.022),y=(w,P)=>m.clone().addScaledVector(v,w).lerp(g.clone().addScaledVector(p,w),P).add(M).toArray(),_=.18+.11*((a*5+d*3)%6),A=y(.1,_),E=y(.77,_+.055);r.push(...A,...E,...y(.44,_+.083),...A,...y(.49,_+.011),...E)}}s=h}}function Np(i,e){const t=[],n=[],r=[[],[],[]],s=[[],[],[]],o=[],a=[],l=[];for(const v of e){let x=function(L,k,D){const G=L*E+Math.sin(P)*k,q=D*E;return new C(v.x+p*(y*G-_*q),(v.y??0)+p*k*w,v.z+p*(_*G+y*q))},N=function(L,k,D){const G=k*p,q=tn(L.x,L.y,L.z,g.range(-.32,.32),g.range(0,Mr),g.range(-.3,.3),G*g.range(1.03,1.2),G*g.range(.79,.98),G),ne=k<.69;(ne?s:r)[v.tone??D].push(q);const ce=g.range(0,Mr),Me=g.range(-.55,.75);for(let le=0;le<(ne?1:3);le++){const ue=ce+.38*le,Y=new C(Math.cos(ue),Me+.3*Math.sin(le*2),Math.sin(ue)).normalize(),ee=Y.clone().multiplyScalar(Ld(Y)+.02).applyMatrix4(q);F(ee,Y.transformDirection(q),g.range(.105,.175))}},F=function(L,k,D){const G=new Je().setFromUnitVectors(Dp,k);G.multiply(new Je().setFromAxisAngle(Dp,g.range(0,Mr)));const q=new Ye().compose(L,G,new C().setScalar(D*p));(g.chance(.58)?o:a).push(q)};const g=mo(v.seed??1),p=v.scale??1,M=v.leanDir??g.range(0,Mr),y=Math.cos(M),_=Math.sin(M),A=Math.abs(v.seed??1)%3,E=g.range(.95,1.08)*[1.05,.91,1.14][A],w=g.range(.94,1.04)*[.98,1.08,.94][A],P=v.lean??[.19,-.08,.13][A],S=[[0,0,0],[-.08,.37,.05],[-.22,1.19,.02],[.07,2.02,-.1],[.46,2.72,-.07],[.37,3.47,.11],[.62,4.12,.18],[.97,4.57,.12]].map(L=>x(...L)),R=(L,k,D=6)=>Xb(t,L,k.map(G=>G*p),D,k[0]>.1?n:null);R(S,[.31,.23,.19,.167,.142,.104,.068,.025],8);const V=M+g.range(-.48,.48),H=A===1?5:4;for(let L=0;L<H;L++){const k=S[L+2],D=V+L*2.4+g.range(-.22,.22),G=(3.35-.25*L)*E*g.range(.89,1.16),q=(L===0?1.72:1.52)-.07*L,ne=g.sign()*g.range(.32,.68),ce=(B,X,W)=>k.clone().add(new C(Math.cos(D)*B-Math.sin(D)*W,X*w,Math.sin(D)*B+Math.cos(D)*W).multiplyScalar(p)),Me=ce(G*.27,.72,-ne*.45),le=ce(G*.61,q*.83,ne*.2),ue=ce(G*.88,q*.92,ne),Y=ce(G,q+.31,ne*.83);R([k,Me,le,ue,Y],[.135-.012*L,.11-.01*L,.078,.046,.014]);const ee=ce(G*.66,q+.6,-ne*1.45);R([le,ce(G*.62,q+.19,-ne*.62),ee],[.069,.045,.015]);const oe=g.range(.83,1);N(ue,oe*1.05,2),N(Y,oe,1),N(ee,oe*.89,L%2?0:1),N(ue.clone().lerp(ee,.47).addScaledVector(new C(0,1,0),.48*p),oe*.69,L%3===1?0:1);const fe=ce(G*.42,q*.82,-ne*1.65);R([Me,ce(G*.33,1.13,-ne*1.2),fe],[.065,.039,.008],5),N(fe,.55,L%2?2:1);const ge=L%2?ee:ue,Pe=g.sign(),Te=ge.clone().add(new C(Math.cos(D+.82*Pe)*.73,-.35,Math.sin(D+.82*Pe)*.73).multiplyScalar(p)),O=Te.clone().add(new C(Math.cos(D+.4*Pe)*.55,-.43,Math.sin(D+.4*Pe)*.55).multiplyScalar(p));R([ge,Te,O],[.036,.022,.007],5);for(let B=0;B<5;B++){const X=(B+.65)/5.65,W=Te.clone().lerp(O,X),U=D+Pe*(B%2?1.31:-.82),K=W.clone().add(new C(.14*Math.cos(U),-.05,.14*Math.sin(U)).multiplyScalar(p));R([W,K],[.012,.006],4),F(K,new C(Math.cos(U),g.range(-.45,.62),Math.sin(U)).normalize(),g.range(.105,.169)),(B===1||B===4)&&l.push(tn(W.x,W.y,W.z,1.25,U,g.range(-.6,.6),p*.2,p*.26,p*.2))}N(Te,.32+.07*(L%2),L%2?1:0)}if(N(S.at(-2),1.11,2),N(S.at(-1),1.06,1),N(S.at(-1).clone().add(new C(.22,.6,-.18).multiplyScalar(p)),.81,0),v.collide!==!1){const L=.23*p;i.collide(v.x-L,v.z-L,v.x+L,v.z+L,(v.y??0)+2.5*p)}}const c=new De(no(t),Ke({color:It.trunk,bands:3,tint:9592696}));c.name="sakuraWood",c.castShadow=!0,c.receiveShadow=!0,i.add(c);const u=new De(no(n),Ke({color:9726057,bands:3}));u.name="sakuraBark",u.userData.nearOnly=!0,i.add(u);function h(v,g,p,M,y=!1){if(!M.length)return;const _=new wn(g,p,M.length);return M.forEach((A,E)=>_.setMatrixAt(E,A)),_.name=v,_.userData.nearOnly=y,i.add(_),_}const d=[];for(const[v,g,p]of[[r,zb,"sakuraCanopy"],[s,Vb,"sakuraCanopyTips"]])for(const[M,y]of v.entries()){const _=h(p+M,g,Fb(M),y);_&&(_.castShadow=!0,d.push(_))}const f=v=>Ke({color:v,bands:"soft",side:vt}),m=[16769245,16762833,15968957];for(const[v,g]of r.entries())h("sakuraOuterFlowers"+v,Gb,f(m[v]),g,!0);return h("sakuraPetals",pu.petals,f(It.blossomLight),o,!0),h("sakuraPinkPetals",pu.petals,f(15769006),a,!0),h("sakuraStamens",pu.pollen,f(13736015),o.concat(a),!0),h("sakuraLeafTips",Wb,f(10132584),l,!0),{wood:c,canopies:d}}const qb=[9222276,6263920,It.cedar,It.willow];function $b(i,e){if(!e.length)return null;const t=[],n=[[],[],[],[]],r=new rn(.62,1,1,7,1),s=new rn(.28,.6,1,5,1);for(const l of e){const c=mo(l.seed??1),u=l.scale??1,{x:h,z:d}=l,f=l.y??0,m=l.lean??0,v=l.leanDir??c.range(0,Math.PI*2),g=l.spread??1,p=l.willow===!0,M=(p?4.3:3.6)*u*c.range(.9,1.15),y=(p?.185:.24)*u;t.push({geometry:r,matrix:tn(h,f+M/2,d,m*Math.sin(v),0,-m*Math.cos(v),y,M,y)}),t.push({geometry:r,matrix:tn(h,f+.2*u,d,0,0,0,y*1.55,.42*u,y*1.55)});const _=new C(0,M/2,0).applyEuler(new vn(m*Math.sin(v),0,-m*Math.cos(v))),A=h+_.x,E=d+_.z,w=f+M/2+_.y,P=(p?5:3)+Math.floor(c.next()*3),x=[];for(let F=0;F<P;F++){const V=F/P*Math.PI*2+c.range(-.4,.4),H=(p?1.35:1.5)*u*c.range(.8,1.25),L=p?c.range(1.02,1.42):c.range(.35,.7),k=A+Math.cos(V)*Math.sin(L)*H*g,D=E+Math.sin(V)*Math.sin(L)*H*g,G=w+Math.cos(L)*H,q=new C(k-A,G-w,D-E),ne=q.length(),ce=new Je().setFromUnitVectors(new C(0,1,0),q.clone().normalize());t.push({geometry:s,matrix:new Ye().compose(new C((A+k)/2,(w+G)/2,(E+D)/2),ce,new C(.15*u,ne,.15*u))}),x.push(new C(k,G,D))}const S=(p?120:30)+Math.floor(c.next()*12);let R=1/0,N=-1/0;for(const F of x)R=Math.min(R,F.y),N=Math.max(N,F.y);for(let F=0;F<S;F++){const V=x[Math.floor(c.next()*x.length)];if(p){const q=.185*u*c.range(.7,1.25),ne=c.range(.05,1),ce=V.x+c.range(-1.05,1.05)*u*g,Me=V.z+c.range(-1.05,1.05)*u*g,le=Math.max(f+.55*u,V.y+.42*u-ne*(V.y-f)*.95),ue=c.next()<.62?3:1;n[ue].push(tn(ce,le,Me,0,c.range(0,3),c.range(-.25,.25),q,q*c.range(1.7,2.6),q*c.range(.85,1.05)));continue}const H=.72*u*c.range(.7,1.25),L=V.x+c.range(-1.25,1.25)*u*g,k=V.y+c.range(-.7,1.5)*u,D=V.z+c.range(-1.25,1.25)*u*g;let G;if(l.tone!==void 0)G=l.tone;else{const q=(k-R)/Math.max(.5,N+1.6*u-R);G=q>.66?0:q<.3?2:1,c.next()<.2&&(G=(G+1)%3)}n[G].push(tn(L,k,D,c.range(0,3),c.range(0,3),c.range(0,3),H,H*c.range(.7,.92),H))}l.collide!==!1&&i.collide(h-y*1.7,d-y*1.7,h+y*1.7,d+y*1.7,f+M)}const o=new De(Pd(t),Ke({color:It.trunkDark,bands:3,tint:7297664}));o.castShadow=o.receiveShadow=!0,o.name="groveWood",i.add(o);const a=new an(1,1);return n.forEach((l,c)=>{if(!l.length)return;const u=new wn(a,Ke({color:qb[c],bands:3,tint:5992332}),l.length);l.forEach((h,d)=>u.setMatrixAt(d,h)),u.castShadow=!0,u.receiveShadow=!1,u.name="groveCanopy"+c,i.add(u)}),[r,s].forEach(l=>l.dispose()),o}const jb=[It.cedarLit,It.cedar,It.cedarDeep];function Yb(i,e){if(!e.length)return null;const t=[],n=[[],[],[]],r=new rn(.34,1,1,6,1),s=new Zs(1,1,7,1);s.translate(0,.5,0);for(const a of e){const l=mo(a.seed??3),c=a.scale??1,{x:u,z:h}=a,d=a.y??0,f=a.lean??0,m=a.leanDir??l.range(0,Math.PI*2),v=10.6*c*l.range(.82,1.18),g=.125*c*l.range(.86,1.22),p=new vn(f*Math.sin(m),0,-f*Math.cos(m)),M=new C(0,1,0).applyEuler(p),y=S=>new C(u,d,h).addScaledVector(M,S),_=y(v/2);t.push({geometry:r,matrix:tn(_.x,_.y,_.z,p.x,0,p.z,g,v,g)});const A=y(.3*c);t.push({geometry:r,matrix:tn(A.x,A.y,A.z,0,0,0,g*1.9,.6*c,g*1.9)});const E=v*l.range(.3,.42),w=v-E,P=6+l.int(0,2),x=v*.15*l.range(.86,1.14);for(let S=0;S<P;S++){const R=S/P,N=E+w*(R+l.range(-.03,.03)),F=w/P*2.15*l.range(.86,1.14),V=x*Math.pow(1-R,.82)*l.range(.88,1.1),H=y(N),L=l.range(0,6.28),k=V*.09,D=l.range(.84,1.18),G=p.x+l.range(-.07,.07),q=p.z+l.range(-.07,.07);let ne=R>.62?0:R<.26?2:1;l.chance(.18)&&(ne=(ne+1)%3),n[ne].push(tn(H.x+Math.cos(L)*k,H.y,H.z+Math.sin(L)*k,G,l.range(0,6.28),q,V,F,V*D))}{const S=y(E+w*.86);n[0].push(tn(S.x,S.y,S.z,p.x,l.range(0,6.28),p.z,x*.3,w*.3*l.range(.9,1.25),x*.3))}for(let S=0;S<2;S++){const R=l.range(.15,.8),N=y(E+w*R),F=x*(1-R)*l.range(.45,.8),V=l.range(0,6.28);n[l.chance(.5)?1:2].push(tn(N.x+Math.cos(V)*F*.55,N.y,N.z+Math.sin(V)*F*.55,p.x,l.range(0,6.28),p.z,F,F*l.range(1.3,2),F))}a.collide}const o=new De(Pd(t),Ke({color:It.cedarBark,bands:3,tint:7297664}));return o.castShadow=o.receiveShadow=!0,o.name="cedarWood",i.add(o),n.forEach((a,l)=>{if(!a.length)return;const c=new wn(s,Ke({color:jb[l],bands:3,tint:5858687}),a.length);a.forEach((u,h)=>c.setMatrixAt(h,u)),c.castShadow=!0,c.receiveShadow=!1,c.name="cedarCanopy"+l,i.add(c)}),r.dispose(),o}function Yg(i,e){if(!e.length)return null;const t=new rn(1,1.16,1,5,1),n=new rn(1.25,1.25,1,5,1),r=[[],[]],s=[],o=[[],[]];for(const c of e){const u=mo(c.seed??5),h=c.n??9;for(let d=0;d<h;d++){const f=c.scale??1,m=(4.2+u.range(-1,1.4))*f,v=.045*f*u.range(.85,1.2),g=c.x+u.range(-1,1)*(c.spread??1.2),p=c.z+u.range(-1,1)*(c.spread??1.2),M=u.range(-.07,.07),y=u.range(0,6.3),_=d%2;r[_].push(tn(g,(c.y??0)+m/2,p,M*Math.sin(y),0,-M*Math.cos(y),v,m,v));for(let A=1;A<5;A++)s.push(tn(g+M*Math.sin(y)*(m*(A/5)-m/2),(c.y??0)+m*(A/5),p-M*Math.cos(y)*(m*(A/5)-m/2),0,0,0,v,.035*f,v));for(let A=0;A<4;A++){const E=(c.y??0)+m*u.range(.66,1),w=.34*f*u.range(.7,1.2);o[A%2].push(tn(g+u.range(-.5,.5)*f,E,p+u.range(-.5,.5)*f,u.range(0,3),u.range(0,3),u.range(0,3),w,w*.42,w*1.25))}}}const a=[It.bamboo,It.bambooDeep];if(r.forEach((c,u)=>{if(!c.length)return;const h=new wn(t,Ke({color:a[u],bands:3,tint:5992332}),c.length);c.forEach((d,f)=>h.setMatrixAt(f,d)),h.castShadow=!0,i.add(h)}),s.length){const c=new wn(n,Ke({color:12109962,bands:2,tint:5992332}),s.length);s.forEach((u,h)=>c.setMatrixAt(h,u)),i.add(c)}const l=new an(1,0);return o.forEach((c,u)=>{if(!c.length)return;const h=new wn(l,Ke({color:u?It.bambooDeep:10928248,bands:3,tint:5992332}),c.length);c.forEach((d,f)=>h.setMatrixAt(f,d)),h.castShadow=!0,i.add(h)}),!0}function Zg(i,e){const t=new an(1,1),n=[It.leaf,It.leafDeep,It.leafPale],r=[[],[],[]];for(const s of e){const o=mo(s.seed??11),a=s.count??3;for(let l=0;l<a;l++){const c=(s.r??.55)*o.range(.75,1.2);r[l%3].push(tn(s.x+o.range(-.5,.5)*(s.spread??1),(s.y??0)+c*.72,s.z+o.range(-.5,.5)*(s.spread??1),o.range(0,3),o.range(0,3),o.range(0,3),c,c*.8,c))}}r.forEach((s,o)=>{if(!s.length)return;const a=new wn(t,Ke({color:n[o],bands:3,tint:5992332}),s.length);s.forEach((l,c)=>a.setMatrixAt(c,l)),a.castShadow=!0,a.receiveShadow=!0,i.add(a)})}const _n={};function Zb(){return _n.torii||(_n.torii=Ke({color:It.torii,bands:3,tint:8011872}),_n.toriiDeep=Ke({color:It.toriiDeep,bands:3,tint:8011872}),_n.wood=Ke({color:It.shrineWood,bands:3,tint:6051456}),_n.woodDark=Ke({color:It.shrineWoodDark,bands:3,tint:5590644}),_n.roof=Ke({color:It.shrineRoof,bands:3,tint:4867176}),_n.stone=Ke({color:It.stone,bands:3,tint:6643072}),_n.stoneDark=Ke({color:It.stoneDark,bands:3,tint:6314104}),_n.stoneWarm=Ke({color:It.stoneWarm,bands:3,tint:6643072}),_n.rope=Ke({color:It.rope,bands:3,tint:9076636}),_n.paper=Ke({color:16513264,bands:2,side:vt,tint:9340589}),_n.metal=Ke({color:It.metal,bands:3,tint:6709392}),_n.metalDark=Ke({color:It.metalDark,bands:3,tint:6051456}),_n.bronze=Ke({color:9401416,bands:3,tint:6969984}),_n.water=Zt({color:It.water,transparent:!0,opacity:.78,cache:!1})),_n}function Kb(i,e){const t=Zb(),n=new Fe,r=e.scale,s=[],o=(c,u)=>s.push({geometry:c,matrix:u});o(new rn(.34*r,.4*r,.2*r,8),tn(0,.1*r,0)),o(new rn(.15*r,.19*r,.9*r,8),tn(0,.65*r,0)),o(new rn(.3*r,.22*r,.14*r,8),tn(0,1.17*r,0));for(let c=0;c<4;c++){const u=c/4*Math.PI*2+Math.PI/4;o(new ri(.1*r,.42*r,.1*r),tn(Math.cos(u)*.2*r,1.45*r,Math.sin(u)*.2*r,0,-u,0))}o(new rn(.3*r,.3*r,.07*r,8),tn(0,1.69*r,0)),o(new Zs(.42*r,.34*r,8),tn(0,1.89*r,0)),o(new oi(.09*r,8,6),tn(0,2.1*r,0));const a=new De(Pd(s),t.stone);a.castShadow=a.receiveShadow=!0,n.add(a),Eb(a,{thickness:.0034});const l=new De(new rn(.16*r,.16*r,.4*r,8),Ke({color:4867156,bands:2,tint:4538204}));return l.position.y=1.45*r,n.add(l),n.position.set(e.x,e.y??0,e.z),n.rotation.y=e.ry??0,i.add(n),n}const Jb={tutorial:7,"river-1":9,"river-2":11,"market-1":9,"market-2":10,"garden-1":9,"garden-2":10,shrine:Math.PI*$t+2},bi=Xn.length,Kg=.85,Up=.95,mu=new WeakMap,Ml=i=>Math.max(0,Math.min(1,i)),Sr=(i,e,t)=>{const n=Ml((t-i)/(e-i));return n*n*(3-2*n)},Sl=i=>i-Math.floor(i),hr=(i,e,t)=>Sl(Math.sin(i*127.1+e*311.7+t*74.7)*43758.5453);function Op(i,e,t){const n=Math.floor(i),r=Math.floor(e),s=Math.floor(t),o=Sr(0,1,Sl(i)),a=Sr(0,1,Sl(e)),l=Sr(0,1,Sl(t)),c=(u,h,d)=>u+(h-u)*d;return c(c(c(hr(n,r,s),hr(n+1,r,s),o),c(hr(n,r+1,s),hr(n+1,r+1,s),o),a),c(c(hr(n,r,s+1),hr(n+1,r,s+1),o),c(hr(n,r+1,s+1),hr(n+1,r+1,s+1),o),a),l)}const Fp=i=>i.radius*Sr(0,1,i.amount),Qb=`varying vec3 vColorRevivalWorldPosition;
`,eT=`
  vec4 colorRevivalPosition = vec4( transformed, 1.0 );
  #ifdef USE_BATCHING
    colorRevivalPosition = batchingMatrix * colorRevivalPosition;
  #endif
  #ifdef USE_INSTANCING
    colorRevivalPosition = instanceMatrix * colorRevivalPosition;
  #endif
  vColorRevivalWorldPosition = ( modelMatrix * colorRevivalPosition ).xyz;
`,tT=`
  varying vec3 vColorRevivalWorldPosition;
  uniform vec3 uColorRevivalCenter[${bi}];
  uniform float uColorRevivalRadius[${bi}];
  uniform float uColorRevivalGlow[${bi}];
  uniform float uColorRevivalOuterCos[${bi}];
  uniform float uColorRevivalInnerCos[${bi}];
  uniform float uColorRevivalPlanetRadius;
  uniform vec3 uColorRevivalPaper;
  uniform vec3 uColorRevivalFringe;
  uniform float uColorRevivalTitlePreview;
  uniform float uColorRevivalSplitX;
  uniform float uColorRevivalViewportWidth;
  float colorRevivalHash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float colorRevivalNoise(vec3 p) {
    vec3 cell = floor(p), u = fract(p); u = u * u * (3.0 - 2.0 * u);
    return mix(mix(mix(colorRevivalHash(cell), colorRevivalHash(cell + vec3(1,0,0)), u.x),
      mix(colorRevivalHash(cell + vec3(0,1,0)), colorRevivalHash(cell + vec3(1,1,0)), u.x), u.y),
      mix(mix(colorRevivalHash(cell + vec3(0,0,1)), colorRevivalHash(cell + vec3(1,0,1)), u.x),
      mix(colorRevivalHash(cell + vec3(0,1,1)), colorRevivalHash(cell + vec3(1,1,1)), u.x), u.y), u.z);
  }
  vec2 colorRevivalAt(vec3 position) {
    vec3 normal = normalize(position), q = normal * uColorRevivalPlanetRadius;
    float warp = 0.0, amount = 0.0, fringe = 0.0;
    bool warped = false;
    for (int i = 0; i < ${bi}; i++) {
      float radius = uColorRevivalRadius[i];
      if (radius <= 0.0) continue;
      float cosine = clamp(dot(normal, uColorRevivalCenter[i]), -1.0, 1.0);
      // Most fragments are settled inside a wave or well outside one. Only
      // its narrow moving boundary pays for acos and watercolor noise.
      if (cosine < uColorRevivalOuterCos[i]) continue;
      if (cosine >= uColorRevivalInnerCos[i]) { amount = 1.0; continue; }
      if (!warped) {
        warp = (colorRevivalNoise(q * .55 + 3.1) - .5) * .9
          + (colorRevivalNoise(q * 1.6 + 7.3) - .5) * .28;
        warped = true;
      }
      float surfaceDistance = acos(cosine) * uColorRevivalPlanetRadius;
      float edge = radius - surfaceDistance + warp * smoothstep(0.0, 1.5, radius);
      amount = max(amount, smoothstep(0.0, ${Kg.toFixed(2)}, edge));
      float band = smoothstep(-.12, .17, edge) * (1.0 - smoothstep(.25, 1.1, edge));
      fringe = max(fringe, band * uColorRevivalGlow[i]);
    }
    return vec2(amount, fringe);
  }
`,nT=`
  vec2 colorRevivalLife = colorRevivalAt(vColorRevivalWorldPosition);
  // The menu boundary lives in screen space, so the rotating camera carries
  // the same buildings through paper and color without rotating the divide.
  if (uColorRevivalTitlePreview > .5) {
    float screenX = gl_FragCoord.x / uColorRevivalViewportWidth;
    // Blend across 20% of the viewport for a gradual paper-to-color wash.
    float feather = .10;
    colorRevivalLife = vec2(smoothstep(uColorRevivalSplitX - feather,
      uColorRevivalSplitX + feather, screenX), 0.0);
  }
  if (colorRevivalLife.x < .999) {
    float colorRevivalLuma = max(dot(outgoingLight, vec3(.2126, .7152, .0722)), 0.0);
    float colorRevivalShade = 1.0 - smoothstep(.12, .65, colorRevivalLuma);
    vec3 colorRevivalSketch = uColorRevivalPaper * clamp(.62 + .42 * sqrt(colorRevivalLuma), .62, 1.08);
    colorRevivalSketch = mix(colorRevivalSketch, vec3(.10, .105, .12), (1.0 - smoothstep(.015, .09, colorRevivalLuma)) * .72);
    float colorRevivalPhase = dot(vColorRevivalWorldPosition, vec3(.76, .34, .55)) * 11.0;
    float colorRevivalWidth = fwidth(colorRevivalPhase);
    float colorRevivalAA = clamp(colorRevivalWidth * .65, .025, .3);
    float colorRevivalStroke = 1.0 - smoothstep(.08 - colorRevivalAA, .08 + colorRevivalAA, abs(fract(colorRevivalPhase) - .5));
    colorRevivalStroke = mix(.14, colorRevivalStroke, 1.0 - smoothstep(.2, .7, colorRevivalWidth));
    colorRevivalSketch *= 1.0 - colorRevivalStroke * colorRevivalShade * .16;
    colorRevivalSketch *= .985 + .03 * colorRevivalNoise(vColorRevivalWorldPosition * .65);
    outgoingLight = mix(colorRevivalSketch, outgoingLight, colorRevivalLife.x);
  }
  outgoingLight = mix(outgoingLight, uColorRevivalFringe, colorRevivalLife.y * .30)
    + uColorRevivalFringe * colorRevivalLife.y * .07;
`;function iT(){const i=Xn.map(o=>({id:o.id,center:qt(o.lat,o.lon),radius:Jb[o.id],duration:o.id==="shrine"?6:2.8,amount:0,elapsed:0,wanted:!1,glow:0})),e=new Map,t=new WeakSet,n={uColorRevivalCenter:{value:i.map(o=>o.center)},uColorRevivalRadius:{value:new Float32Array(bi)},uColorRevivalGlow:{value:new Float32Array(bi)},uColorRevivalOuterCos:{value:new Float32Array(bi)},uColorRevivalInnerCos:{value:new Float32Array(bi)},uColorRevivalPlanetRadius:{value:$t},uColorRevivalPaper:{value:new Oe(15002362)},uColorRevivalFringe:{value:new Oe(16768416)},uColorRevivalTitlePreview:{value:0},uColorRevivalSplitX:{value:.5},uColorRevivalViewportWidth:{value:1}};function r(){i.forEach((o,a)=>{const l=Fp(o);n.uColorRevivalRadius.value[a]=l,n.uColorRevivalGlow.value[a]=o.glow,n.uColorRevivalOuterCos.value[a]=Math.cos(Math.min(Math.PI,(l+.75)/$t)),n.uColorRevivalInnerCos.value[a]=l>1.8?Math.cos(Math.min(Math.PI,(l-1.8)/$t)):1.01})}function s(o){if(t.has(o))return o;const a=mu.get(o)||o;if(e.has(a))return e.get(a);const l=a.clone(),c=a.onBeforeCompile,u=a.customProgramCacheKey.call(a);return l.onBeforeCompile=function(h,d){c.call(this,h,d),!(!h.vertexShader.includes("#include <project_vertex>")||!h.fragmentShader.includes("#include <opaque_fragment>"))&&(Object.assign(h.uniforms,n),h.vertexShader=Qb+h.vertexShader.replace("#include <project_vertex>",`${eT}
#include <project_vertex>`),h.fragmentShader=tT+h.fragmentShader.replace("#include <opaque_fragment>",`${nT}
#include <opaque_fragment>`))},l.customProgramCacheKey=()=>`${u}|sakura-color-revival-v2`,l.userData.colorRevival=!0,e.set(a,l),t.add(l),mu.set(l,a),l}return{setTitlePreview(o,a=.5,l=1){n.uColorRevivalTitlePreview.value=o?1:0,n.uColorRevivalSplitX.value=Number.isFinite(a)?Ml(a):.5,n.uColorRevivalViewportWidth.value=Math.max(1,Number.isFinite(l)?l:1)},attach(o,{excludeMaterials:a=[],excludeObjects:l=[]}={}){const c=new Set(a),u=new Set(l),h=new Map;function d(f){if(!(f.visible===!1||u.has(f))){if(f.isMesh){const v=(Array.isArray(f.material)?f.material:[f.material]).map(g=>{const p=mu.get(g)||g;if(!g||g.visible===!1||c.has(g)||c.has(p))return g;const M=s(g);return h.set(g,M),h.set(p,M),M});f.material=Array.isArray(f.material)?v:v[0]}for(const m of f.children)d(m)}}return d(o),h},sync(o,{instant:a=!1}={}){const l=new Set(o||[]);for(const c of i){const u=l.has(c.id);a?(c.amount=u?1:0,c.elapsed=u?c.duration+Up:0,c.glow=0):(!u||!c.wanted)&&(c.amount=0,c.elapsed=0,c.glow=u?1:0),c.wanted=u}r()},update(o){const a=Number.isFinite(o)?Math.max(0,o):0;for(const l of i)l.wanted&&(l.elapsed+=a,l.amount=Ml(l.elapsed/l.duration),l.glow=l.elapsed<l.duration?1:Ml(1-(l.elapsed-l.duration)/Up));r()},sample(o){const a=o?.isVector3?o.clone().normalize():new C().fromArray(o).normalize(),l=a.clone().multiplyScalar($t),c=(Op(l.x*.55+3.1,l.y*.55+3.1,l.z*.55+3.1)-.5)*.9+(Op(l.x*1.6+7.3,l.y*1.6+7.3,l.z*1.6+7.3)-.5)*.28;let u=0,h=0;for(const d of i){const f=Fp(d);if(f<=0)continue;const m=Math.acos(Math.max(-1,Math.min(1,a.dot(d.center))))*$t,v=f-m+c*Sr(0,1.5,f);u=Math.max(u,Sr(0,Kg,v)),h=Math.max(h,Sr(-.12,.17,v)*(1-Sr(.25,1.1,v))*d.glow)}return{amount:u,edge:h}},snapshot(){return{titlePreview:{enabled:n.uColorRevivalTitlePreview.value===1,splitX:n.uColorRevivalSplitX.value,viewportWidth:n.uColorRevivalViewportWidth.value},regions:i.map(({id:o,amount:a,wanted:l,radius:c,duration:u})=>({id:o,amount:a,wanted:l,radius:c,duration:u}))}}}}function Hh(i,{direction:e=1,duration:t=.48}={}){const n=e*Math.PI/2;let r=0,s=0,o=0,a=0;return{get moving(){return o>0},get remaining(){return o*t-a},sync(l,{instant:c=!1}={}){if(c){r=l,s=l*n,o=0,a=0,i.y=s;return}o+=(l-r+4)%4,r=l},update(l){let c=Math.max(0,l);for(;o&&c>0;){const u=Math.min(c,t-a);a+=u,c-=u;const h=Math.min(1,a/t),d=h*h*(3-2*h);i.y=s+n*d,a>=t&&(s+=n,i.y=s,o--,a=0)}}}}const Bp=new C(0,1,0),kp=Math.PI*2,rl=.8,Gi=1.6,bs=4,gu=i=>i*i*(3-2*i),Lo=bt.clamp;function rT(){const e=new Uint8Array(4096);for(let n=0;n<32;n++)for(let r=0;r<32;r++){const s=(n*32+r)*4,o=Math.hypot((r+.5)/32*2-1,(n+.5)/32*2-1);e[s]=e[s+1]=e[s+2]=255,e[s+3]=Math.round(255*Math.pow(Math.max(0,1-o),2))}const t=new _a(e,32,32);return t.needsUpdate=!0,t}function sT({foxNormals:i,lampNormal:e,radius:t=$t,sampleRadius:n=()=>t}){const r=i.map(D=>D.clone().normalize()),s=e.clone().normalize(),o=r[0].clone().add(r[1]).normalize(),a=Tt(o,s),l=new C().crossVectors(a,o).normalize(),c=Tt(s,a),u=new C().crossVectors(c,s).normalize(),h=new Fe;h.name="sakura-foxfire-guide",h.userData.dynamic=!0,h.visible=!1;const d=rT(),f=new Wt({color:16773051,transparent:!0,depthWrite:!1}),m=new ca({map:d,color:16763511,transparent:!0,opacity:.78,depthWrite:!1}),v=new oi(.16,10,8),g=v.attributes.position;for(let D=0;D<g.count;D++){const G=g.getY(D),q=Math.max(0,G/.16);g.setXYZ(D,g.getX(D)*(1-q*.7)+q*q*.065,G*1.8,g.getZ(D)*(1-q*.7))}const p=r.map(()=>{const D=new Fe,G=new De(v,f);D.add(G);const q=new Bl(m);return q.scale.setScalar(1.1),D.add(q),h.add(D),D}),M=new Wt({color:16764806,transparent:!0,opacity:0,depthWrite:!1,side:vt}),y=new Ma(.44,.49,32),_=r.map(D=>{const G=new De(y,M);return G.position.copy(D).multiplyScalar(n(D)+.19),G.quaternion.setFromUnitVectors(new C(0,0,1),D),h.add(G),G}),A=new Ks;A.moveTo(0,-.11),A.bezierCurveTo(-.14,-.01,-.12,.12,-.025,.11),A.lineTo(0,.08),A.lineTo(.025,.11),A.bezierCurveTo(.12,.12,.14,-.01,0,-.11);const E=new Wt({color:16758992,transparent:!0,opacity:.9,side:vt,depthWrite:!1}),w=new wn(new uc(A,5),E,44);w.name="foxfire-sakura-petals",w.frustumCulled=!1,w.instanceMatrix.setUsage(Ch),w.count=0,h.add(w);const P=new Wt({color:16766092,transparent:!0,opacity:.8,depthWrite:!1}),x=new wn(new an(.035,0),P,40);x.name="foxfire-golden-trail",x.frustumCulled=!1,x.instanceMatrix.setUsage(Ch),x.count=0,h.add(x);const S=new De(new ni(1.9,1.9),new Wt({map:d,color:16765094,transparent:!0,opacity:.32,depthWrite:!1,side:vt}));S.position.copy(s).multiplyScalar(n(s)+.08),S.quaternion.setFromUnitVectors(new C(0,0,1),s),h.add(S);const R=new Rt,N=new C,F=new C;let V=!1,H=0;function L(D,G,q){if(D<rl){const ne=gu(Lo((D-.3)/.5,0,1)),ce=ne*kp;q.copy(r[G]).multiplyScalar(n(r[G])+.35+ne*.85).addScaledVector(l,Math.sin(ce)*.32).addScaledVector(a,(1-Math.cos(ce))*.25)}else if(D<Gi){const ne=gu((D-rl)/(Gi-rl));q.copy(Wl(r[G],o,ne)),q.multiplyScalar(n(q)+1.2+Math.sin(ne*Math.PI)*.25)}else if(D<bs){const ne=gu((D-Gi)/(bs-Gi));q.copy(Wl(o,s,ne)),q.multiplyScalar(n(q)+1.2-ne*.2).addScaledVector(l,Math.sin(ne*Math.PI*2)*.16*Math.sin(ne*Math.PI))}else{const ne=D-bs,ce=ne*1.6;q.copy(s).multiplyScalar(n(s)+1+Math.sin(ne*2)*.12).addScaledVector(u,Math.sin(ce)*.68).addScaledVector(c,(1-Math.cos(ce))*.45)}return q}function k(){if(h.visible=V,!V){w.count=x.count=0;return}const D=Lo((H-.3)/.35,0,1),G=H>=Gi;p.forEach((le,ue)=>{le.visible=D>0&&(!G||ue===0),L(H,ue,le.position),F.copy(le.position).normalize(),le.quaternion.setFromUnitVectors(Bp,F);const Y=D*(1+Math.sin(H*7+ue*2)*.07);le.scale.setScalar(Y*(ue===1?1-Lo((H-Gi+.2)/.2,0,1):1))});const q=(H-.3)/.7;M.opacity=q>=0&&q<1?Math.sin(q*Math.PI)*.85:0,_.forEach(le=>{le.visible=M.opacity>0,le.scale.setScalar(1+Lo(q,0,1)*1.4)});let ne=0,ce=0;for(let le=0;le<32;le++){const ue=H-le*.045;if(ue<=.3)continue;const Y=ue>=Gi?0:le%2;L(ue,Y,N),F.copy(N).normalize();const ee=.12+le*.008,oe=le*2.399+H*1.8;R.position.copy(N).addScaledVector(l,Math.sin(oe)*ee).addScaledVector(a,Math.cos(oe)*ee).addScaledVector(F,Math.sin(oe*1.3)*.12),R.quaternion.setFromUnitVectors(Bp,F),R.rotateX(.5+Math.sin(oe)*.8),R.rotateZ(oe),R.scale.setScalar((.45+.35*Math.sin(le*1.7)**2)*D),R.updateMatrix(),w.setMatrixAt(ne++,R.matrix)}for(let le=0;le<40;le++){const ue=H-le*.025;ue<=.3||(L(ue,ue>=Gi?0:le%2,R.position),R.position.addScaledVector(l,Math.sin(le*2.4+H)*.09),R.quaternion.identity(),R.scale.setScalar((1-le/44)*D),R.updateMatrix(),x.setMatrixAt(ce++,R.matrix))}const Me=Lo((H-bs)/.5,0,1);for(let le=0;le<12&&Me>0;le++){const ue=le*kp/12+H*.12,Y=.85+Math.sin(H*2)*.08;R.position.copy(s).multiplyScalar(n(s)).addScaledVector(u,Math.sin(ue)*Y).addScaledVector(c,Math.cos(ue)*Y).normalize().multiplyScalar(n(R.position)+.11+Math.sin(H*2+le)*.025),R.quaternion.setFromUnitVectors(new C(0,0,1),s),R.rotateZ(-ue),R.scale.setScalar(Me*(.6+.12*Math.sin(H*2))),R.updateMatrix(),w.setMatrixAt(ne++,R.matrix)}S.visible=Me>0,S.material.opacity=Me*(.22+Math.sin(H*2)*.06),w.count=ne,x.count=ce,w.instanceMatrix.needsUpdate=x.instanceMatrix.needsUpdate=!0}return{group:h,sync(D,{instant:G=!1}={}){const q=!!D?.exploration?.solved&&!D?.lit?.includes(On);!G&&q===V||(q?(G||!V)&&(V=!0,H=G?bs:0):(V=!1,H=0),k())},update(D){V&&(H+=Math.max(0,Number.isFinite(D)?D:0),k())},inspect(){return{active:V,phase:V?H<rl?"awakening":H<Gi?"converging":H<bs?"travelling":"orbiting":"idle",elapsed:H,flames:V?p.filter(D=>D.visible).map(D=>D.position.toArray()):[],petals:w.count,target:s.clone().multiplyScalar(n(s)).toArray()}}}}function oT(i){const{localFrame:e,offset:t,put:n,prop:r,tree:s,sign:o,curveRect:a,staticRoot:l,addFootprint:c,footprints:u,obstacles:h,stoneMaterial:d,waterMaterial:f,colorRevival:m,sampleRadius:v}=i,g=Ke({color:9794647,bands:3}),p=Ke({color:6773074,bands:3}),M=Ke({color:10988192,bands:3}),y=Ke({color:10923378,bands:3}),_=Ke({color:12875634,bands:3}),A=Ke({color:15260608,bands:3}),E=gc.map(T=>{const b=qt(T.lat,T.lon),z=b.clone().multiplyScalar(v(b));return{...T,normal:b,position:z,focus:z.clone().addScaledVector(b,T.height)}}),w=T=>E.find(b=>b.id===T),P=e(w("trail").normal),x=e(qt(Yl.lat,Yl.lon));function S(T,b=512,z=384){const J=document.createElement("canvas");J.width=b,J.height=z;const he=J.getContext("2d");T(he,b,z);const ie=new lc(J);return ie.colorSpace=en,ie}const R=S((T,b,z)=>{T.fillStyle="#e5d2ae",T.fillRect(0,0,b,z),T.fillStyle="#c7ba97",T.fillRect(22,20,b-44,270),T.fillStyle="#7d7054",T.fillRect(22,220,b-44,70),T.strokeStyle="#6b5543",T.lineWidth=22;for(const J of[-1,1])T.beginPath(),T.moveTo(255,258),T.lineTo(255+J*50,102),T.stroke();for(const[J,he,ie]of[[157,100,64],[219,73,70],[297,76,68],[359,110,59]])T.fillStyle="#ad8e82",T.beginPath(),T.arc(J,he,ie,0,Math.PI*2),T.fill();T.strokeStyle="#d9c8a6",T.lineWidth=7,T.beginPath(),T.moveTo(252,285),T.quadraticCurveTo(335,220,435,213),T.stroke(),T.fillStyle="#574938",T.font='bold 28px "Microsoft YaHei",sans-serif',T.textAlign="center",T.fillText("双生樱 · 两干同根",256,330),T.font='21px "Microsoft YaHei",sans-serif',T.fillText("树后石径，通往忘却的小祠",256,364)}),N=new Fe;for(const T of[-.57,.57])N.add(it(.08,1.7,.08,g,T,.85,0));N.add(it(1.6,1.2,.12,p,0,1.2,0));const F=new De(new ni(1.43,1.07),Zt({map:R,side:vt,cache:!1}));F.position.set(0,1.2,.075),N.add(F),sl(N);const V=n(N,w("photo").normal);V.name="old-photo-board",V.userData.dynamic=!0;const H=new Fe,L=Ke({color:8876893,bands:3});for(const T of[-1,1]){const b=Mt(.13,.24,2.3,7,L,T*.28,1.13,0);b.rotation.z=T*-.19,H.add(b)}const k=Mt(.28,.38,.27,7,L,0,.13,0);H.add(k),r(P,-2.4,.1,H,0,.8,.6,2.4),s(P,-2.95,-.15,.68,742),s(P,-1.85,-.15,.68,745),o(P,1.8,.4,"双生樱","两干同根，石径在后");function D(T,b,z,J,he,ie){const Ee=t(T,b,z);if(u[0].contact(Ee,.8))return;const ve=new Fe,ke={add:Ne=>ve.add(Ne),collide(){}};J==="cedar"?Yb(ke,[{x:0,z:0,scale:he,seed:ie,collide:!1}]):J==="bamboo"?Yg(ke,[{x:0,z:0,scale:he,seed:ie,n:6,spread:.6}]):Zg(ke,[{x:0,z:0,r:he,count:4,spread:.7,seed:ie}]),n(ve,Ee),J!=="shrubs"&&c(Ee,e(Ee).forward,.4,.4,2.5,J==="bamboo"?.65:.2)}for(const[T,[b,z]]of[[-6,7],[5.5,6],[-5,2],[5,1],[-6,-3.5],[5.5,-4],[-7,-8],[5,-8.5],[0,-10]].entries())T%3===0?s(P,b,z,.69,760+T,!0):D(P,b,z,"cedar",.48+T%2*.08,760+T);for(const[T,[b,z]]of[[-4.1,5],[3.8,3],[-3.8,-2.8],[3.9,-4.4],[-5,-6.5]].entries())D(P,b,z,"shrubs",.45,785+T);for(const[T,[b,z]]of[[-7.7,4.5],[-7.4,.5],[-7.2,-3.8],[8.8,-3.7],[7.7,4.4]].entries())D(x,b,z,"bamboo",.85,810+T);for(const[T,[b,z]]of[[-9,7],[-8.5,-7],[7.7,-7],[10,2]].entries())D(x,b,z,"cedar",.52,825+T);l.add(a(x,0,0,10.7,10,.027,d));function G(T,b,z,J){const he=new Fe,ie=J==="x";for(let Ee=0;Ee<=Math.ceil(z/.34);Ee++){const ve=-z/2+z*Ee/Math.ceil(z/.34);he.add(Mt(.035,.045,1.12,5,y,ie?ve:0,.56,ie?0:ve))}for(const Ee of[.3,.86])he.add(it(ie?z:.07,.07,ie?.07:z,p,0,Ee,0));r(x,T,b,he,0,ie?z:.16,ie?.16:z,1.15)}G(-5.4,0,10,"z"),G(0,-5,10.8,"x"),G(-3.5,5,3.8,"x"),G(3.5,5,3.8,"x"),G(5.4,-3.2,3.6,"z"),G(5.4,3.2,3.6,"z");const q=new Fe;for(const T of[-1.6,1.6])q.add(Mt(.105,.12,2.6,7,_,T,1.3,0));q.add(it(3.75,.19,.33,p,0,2.55,0)),q.add(it(3.4,.14,.17,_,0,2.15,0)),r(x,0,5,q),o(x,-2.5,6.1,"忘れ小祠","石狐仍守着未完的约定");const ne=s(x,0,-6.7,1.18,850);ne.name="hidden-ancient-sakura",l.add(a(x,7.4,0,1.55,10.5,.037,f));for(const[T,b,z]of[[-7.3,-1.7,.65],[-7.8,-.6,.9],[-6.9,.4,.45]]){const J=new De(new an(z,0),M);J.scale.set(1,.7,.85),J.position.y=z*.45;const he=new Fe;he.add(J),r(x,T,b,he,0,z*1.5,z*1.2,z)}const ce=S((T,b,z)=>{T.fillStyle="#e4d7b5",T.fillRect(0,0,b,z),T.strokeStyle="#9b5d59",T.lineWidth=12,T.strokeRect(14,14,b-28,z-28),T.strokeStyle="#6b9daa",T.lineWidth=20,T.beginPath(),T.moveTo(45,135),T.bezierCurveTo(150,80,200,190,300,142),T.bezierCurveTo(385,100,400,157,465,126),T.stroke(),T.fillStyle="#936c7c",T.font='bold 42px "Microsoft YaHei",sans-serif',T.textAlign="center",T.fillText("花纹复现",256,73),T.font='29px "Microsoft YaHei",sans-serif',T.fillText("循蓝色水纹，拉开竹篱木闩",256,236),T.font='31px "Microsoft YaHei",sans-serif',T.fillText("通往祭典小院",256,307)}),Me=new De(new ni(2.1,1.48),Zt({map:ce,side:vt,cache:!1}));Me.position.y=1.35;const le=new Fe;le.add(Me);const ue=n(le,w("mural").normal);ue.userData.dynamic=!0,ue.name="revived-fox-mural";const Y=new Fe;Y.add(it(2.27,1.65,.09,A,0,1.35,-.065)),n(Y,w("mural").normal);function ee(T){const b=new Fe,z=Ke({color:13684160,bands:3}),J=Ke({color:5723988,bands:3});b.add(it(.85,.16,.85,M,0,.08,0));const he=new De(new an(.39,1),z);he.scale.set(.7,1.25,.75),he.position.set(0,.59,-.08),b.add(he);for(const _e of[-.18,.18])b.add(Mt(.065,.09,.56,6,z,_e,.43,.16));const ie=new De(new an(.28,1),z);ie.position.set(0,1.03,.06),b.add(ie);for(const _e of[-.17,.17]){const Ie=new De(new Zs(.12,.31,4),z);Ie.position.set(_e,1.32,.035),b.add(Ie)}const Ee=new De(new Zs(.14,.36,5),z);Ee.rotation.x=Math.PI/2,Ee.position.set(0,1,.32),b.add(Ee);const ve=new De(new an(.055,0),J);ve.position.set(0,1,.5),b.add(ve);for(const _e of[-.13,.13]){const Ie=new De(new oi(.035,5,4),J);Ie.position.set(_e,1.1,.265),b.add(Ie)}const ke=new De(new an(.25,1),z);ke.scale.set(.75,1.4,.8),ke.position.set(.27,.38,-.32),ke.rotation.z=-.45,b.add(ke),b.add(it(.39,.22,.045,_,0,.81,.25)),sl(b);const Ne=n(b,w(T).normal);return Ne.userData.dynamic=!0,Ne.name=T,c(w(T).normal,e(w(T).normal).forward,.85,.85,1.45),w(T).occluder=h.at(-1),{wrapper:Ne,group:b}}const oe=[ee("fox-left"),ee("fox-right")],fe=sT({foxNormals:["fox-left","fox-right"].map(T=>w(T).normal),lampNormal:qt(Bh.lat,Bh.lon),sampleRadius:v});l.parent.add(fe.group);const ge=w("gate").normal,Pe=e(ge),Te=new Fe,O=new Fe;O.position.z=-1.25,Te.add(O);for(const T of[-1.3,1.3])Te.add(Mt(.07,.08,1.6,6,p,0,.8,T));for(let T=0;T<10;T++)O.add(Mt(.045,.05,1.35,5,y,0,.7,.12+T*.25));for(const T of[.33,1.05])O.add(it(.1,.09,2.5,p,0,T,1.25));sl(O),sl(Te);const B=n(Te,ge);B.userData.dynamic=!0,B.name="bamboo-shortcut-gate";const X=c(ge,Pe.forward,.22,2.65,1.5),W=h.at(-1);W.name="bamboo-gate-collision",w("gate").occluder=W,w("mural").focus.addScaledVector(e(w("mural").normal).forward,.16),l.add(a(x,7.4,0,3.1,2.2,.065,Ke({color:11836541,bands:3,side:vt})));let U=!1,K=0,te=0;const se=oe.map(T=>Hh(T.group.rotation)),Re=(T,b)=>{const z=T.indexOf(b);z>=0&&T.splice(z,1)};function Be(T){Me.visible=!!T?.lit?.includes(On)&&m.sample(w("mural").normal).amount>.85}return{interactions:E,foxes:oe,foxfire:fe,mural:Me,gate:B,gateFootprint:X,gateObstacle:W,get navigationRevision(){return te},get muralVisible(){return Me.visible},sync(T,{instant:b=!1}={}){const z=T?.exploration||{},J=!!z.gate;J!==U&&(U=J,te++,U?(Re(u,X),Re(h,W)):(u.includes(X)||u.push(X),h.includes(W)||h.push(W))),b&&(K=U?1:0),O.rotation.y=K*Math.PI/2,se.forEach((he,ie)=>he.sync((z.fox?.[ie]||0)%4,{instant:b})),(b||!z.solved||T.lit.includes(On)||!se.some(he=>he.moving))&&fe.sync(T,{instant:b}),Be(T)},update(T,b){const z=Math.max(...se.map(J=>J.remaining));se.forEach(J=>J.update(T)),se.some(J=>J.moving)||fe.sync(b),fe.update(Math.max(0,T-z)),K=bt.damp(K,U?1:0,5,T),O.rotation.y=K*Math.PI/2,Be(b)}}}function sl(i){const e=new Map;for(const t of[...i.children]){if(!t.isMesh||Array.isArray(t.material))continue;const n=e.get(t.material)||[];n.push(t),e.set(t.material,n)}for(const[t,n]of e){if(n.length<2)continue;const r=n.map(a=>(a.updateMatrix(),(a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone()).applyMatrix4(a.matrix))),s=mc(r,!1);if(r.forEach(a=>a.dispose()),!s)continue;const o=new De(s,t);o.castShadow=o.receiveShadow=!0,n.forEach(a=>a.removeFromParent()),i.add(o)}}const Os=1e-8;function aT(i,e,t){const n=e.normal,r=Math.max(-1,Math.min(1,i.dot(n)));if(r<.35)return null;const s=Math.acos(r),o=s*t,a=Tt(n,e.forward),l=new C().crossVectors(n,a).normalize(),c=i.clone().addScaledVector(n,-r);return c.lengthSq()<Os?{x:0,z:0,right:l,heading:a}:(c.normalize(),{x:o*c.dot(l),z:o*c.dot(a),right:l,heading:a})}function Jg(i,e,t,n){if(e.contact)return e.contact(i,t);const r=aT(i,e,n);if(!r)return null;let s,o;if(Number.isFinite(e.radius)){const a=Math.hypot(r.x,r.z),l=e.radius+t;if(a>=l-Os)return null;a>Os?(s=r.x/a,o=r.z/a):(s=1,o=0)}else{const a=e.width/2,l=e.depth/2,c=Math.max(-a,Math.min(a,r.x)),u=Math.max(-l,Math.min(l,r.z)),h=r.x-c,d=r.z-u,f=Math.hypot(h,d);if(f>=t-Os)return null;f>Os?(s=h/f,o=d/f):a-Math.abs(r.x)<l-Math.abs(r.z)?(s=Math.sign(r.x)||1,o=0):(s=0,o=Math.sign(r.z)||1)}return r.right.multiplyScalar(s).addScaledVector(r.heading,o).normalize()}function io(i,e,t=.28,n=pc){return e.some(r=>Jg(i,r,t,n))}function lT(i,e,t,n,r=[],s={}){const o=s.radius??pc,a=s.playerRadius??.28,l=s.sampleRadius??(()=>o);if(!Number.isFinite(n)||!(o>0))throw new Error("Invalid sphere movement.");let c=i.clone().normalize(),u=Tt(c,e),h=Tt(c,t);n<0&&h.negate();const d=Math.max(1,Math.ceil(Math.abs(n)/.12)),f=Math.abs(n)/d;let m=0;for(let g=0;g<d&&f>Os;g++){let p=xp(c,u,h,f,o);const M=r.map(y=>Jg(p.normal,y,a,o)).filter(Boolean);if(M.length){const y=h.clone();for(const A of M){const E=fa(A,p.normal,c),w=y.dot(E);w<0&&y.addScaledVector(E,-w)}const _=y.length();if(_<1e-5||(p=xp(c,u,y.multiplyScalar(1/_),f*_,o),io(p.normal,r,a,o)))continue}m+=_t(c,p.normal,o),h=fa(h,c,p.normal),c=p.normal,u=p.forward}const v=l(c);return{normal:c,forward:u,direction:h,distance:m,position:c.clone().multiplyScalar(Number.isFinite(v)?v:o)}}const ol=new Rg;function Dd(i,e,t=[],n=.12){const r=e.clone().sub(i),s=r.length();return s<=n*2?!0:(ol.set(i,r.multiplyScalar(1/s)),ol.near=n,ol.far=s-n,ol.intersectObjects(t,!0).length===0)}function cT(i,e,t){const n=qt(i.lat,i.lon),r=Tt(n,new C(0,1,0)),o=new C(1,0,0).applyQuaternion(ir(n,r)).multiplyScalar(e).addScaledVector(r,t),a=o.length();return kg(a?n.multiplyScalar(Math.cos(a/gi)).addScaledVector(o,Math.sin(a/gi)/a):n)}const vi=Object.freeze([{id:"chimes",name:"风铃竹庭",...nn(au.chimes)},{id:"water",name:"山茶水庭",...nn(au.water)},{id:"stars",name:"星见石园",...nn(au.stars)}].map(Object.freeze)),uT=Object.fromEntries(vi.map(i=>[i.id,i])),Kn=(i,e,t,n,r,s=1.1)=>Object.freeze({id:i,district:e,label:t,...cT(uT[e],n,r),height:s}),pa=Object.freeze([Kn("chimes-clue","chimes","阅读风铃短笺",0,-4),Kn("chime-moon","chimes","敲响月纹风铃",-2.5,0,1.5),Kn("chime-leaf","chimes","敲响叶纹风铃",0,0,1.5),Kn("chime-flower","chimes","敲响花纹风铃",2.5,0,1.5),Kn("water-clue","water","阅读水庭石刻",2.8,5),Kn("water-a","water","转动上游水槽",-2.6,2,.6),Kn("water-b","water","转动转角水槽",-2.6,-.6,.6),Kn("water-c","water","转动池边水槽",0,-.6,.6),Kn("stars-clue","stars","阅读星图石碑",0,5.5),Kn("stars-outer","stars","转动外层星盘",-3.2,1.5),Kn("stars-middle","stars","转动中层星盘",0,1.5),Kn("stars-inner","stars","转动内层星盘",3.2,1.5)]),Zr=Object.freeze(["leaf","moon","flower"]),jr=Object.freeze({chimes:3,water:2,stars:2}),Zl=Object.freeze([0,1,0]),Nd=Object.freeze([2,0,2]),hT=Object.freeze(["月","星","花","日"]),Ud=Object.freeze([1,3,2]),Od=Object.freeze({moon:Object.freeze({fill:"#c6c3ff",outline:"#484775",detail:"#f7f3ff"}),star:Object.freeze({fill:"#45b5c6",outline:"#173f54",detail:"#d9fbff"}),flower:Object.freeze({fill:"#f278a5",outline:"#762943",detail:"#ffd36a"}),sun:Object.freeze({fill:"#ffbe47",outline:"#774213",detail:"#fff0ad"})}),Qg=Math.PI*2,vu=i=>{const e=i*.55228475;return[["moveTo",i,0],["bezierCurveTo",i,e,e,i,0,i],["bezierCurveTo",-e,i,-i,e,-i,0],["bezierCurveTo",-i,-e,-e,-i,0,-i],["bezierCurveTo",e,-i,i,-e,i,0],["closePath"]]},e0=(i,e)=>i.map(([t,...n])=>{const r=[];for(let s=0;s<n.length;s+=2){const o=n[s],a=n[s+1];r.push(o*Math.cos(e)-a*Math.sin(e),o*Math.sin(e)+a*Math.cos(e))}return[t,...r]}),t0=Array.from({length:10},(i,e)=>{const t=e*Math.PI/5-Math.PI/2,n=e%2?.4:1;return[e?"lineTo":"moveTo",Math.cos(t)*n,Math.sin(t)*n]});t0.push(["closePath"]);const dT=[["moveTo",-.2586255,-.3559675],["bezierCurveTo",-.63,-.62,-.45,-1.04,0,-1],["bezierCurveTo",.45,-1.04,.63,-.62,.2586255,-.3559675]],n0=Array.from({length:5},(i,e)=>{const t=e0(dT,e*Qg/5);return e?t.slice(1):t}).flat();n0.push(["closePath"]);const fT=Array.from({length:8},(i,e)=>({commands:e0([["moveTo",-.075,-.72],["lineTo",-.075,-1],["lineTo",.075,-1],["lineTo",.075,-.72],["closePath"]],e*Qg/8)})),zp={star:[{commands:t0},{detail:!0,commands:[["moveTo",0,-.25],["lineTo",.13,-.04],["lineTo",0,.12],["lineTo",-.13,-.04],["closePath"]]}],flower:[{commands:n0},{detail:!0,commands:vu(.23)}],sun:[...fT,{commands:vu(.48)},{detail:!0,commands:vu(.19)}],moon:[{commands:[["moveTo",.42,-.87],["bezierCurveTo",-.22,-1.12,-1,-.61,-.98,0],["bezierCurveTo",-.96,.69,-.25,1.11,.42,.87],["bezierCurveTo",-.08,.68,-.36,.34,-.36,0],["bezierCurveTo",-.36,-.34,-.08,-.68,.42,-.87],["closePath"]]}]};function Fd(i){if(!zp[i])throw new RangeError(`Unknown puzzle symbol: ${i}`);return zp[i]}function pT(i,e,t,n,r){const s=Od[e];i.save(),i.translate(t,n),i.scale(r,r),i.strokeStyle=s.outline,i.lineWidth=.11,i.lineJoin="round";for(const o of Fd(e)){i.beginPath();for(const[a,...l]of o.commands)i[a](...l);i.fillStyle=o.detail?s.detail:s.fill,i.fill(),i.stroke()}i.restore()}const mT={moveTo:"M",lineTo:"L",bezierCurveTo:"C",quadraticCurveTo:"Q",closePath:"Z"};function Ts(i,e,t,n){const r=Od[i],s=Fd(i).map(o=>`<path d="${o.commands.map(([l,...c])=>mT[l]+c.map(u=>Number(u.toFixed(5))).join(" ")).join(" ")}" fill="${o.detail?r.detail:r.fill}"/>`).join("");return`<g transform="translate(${e} ${t}) scale(${n})" stroke="${r.outline}" stroke-width=".11" stroke-linejoin="round">${s}</g>`}const dr=Math.PI*2;function gT(i){const{localFrame:e,offset:t,put:n,prop:r,tree:s,sign:o,bench:a,curveRect:l,staticRoot:c,addFootprint:u,footprints:h,obstacles:d,waterMaterial:f,glowMap:m,sampleRadius:v}=i,g=vi.map($=>({...$,normal:qt($.lat,$.lon)})),p=Object.fromEntries(g.map($=>[$.id,e($.normal)])),M=pa.map($=>{const pe=qt($.lat,$.lon),be=pe.clone().multiplyScalar(v(pe));return{...$,normal:pe,position:be,focus:be.clone().addScaledVector(pe,$.height)}}),y=$=>M.find(pe=>pe.id===$),_=Ke({color:et.lacquer,bands:3}),A=Ke({color:et.ridge,bands:3}),E=Ke({color:et.stone,bands:3}),w=Ke({color:et.gold,bands:3}),P=Ke({color:8889466,bands:3}),x=Ke({color:14326954,bands:3}),S=Zt({color:16765322}),R=Zt({color:9801344}),N=Zt({color:7322311}),F=Zt({color:15315391}),V=[S,R,N,F],H=Object.fromEntries(Object.entries(Od).map(([$,pe])=>[$,Object.fromEntries(Object.entries(pe).map(([be,we])=>[be,Zt({color:we,cache:!1})]))])),L=Zt({color:16773327,cache:!1}),k=Zt({color:5982520,cache:!1}),D=Zt({color:8665904,side:vt,cache:!1});V.push(L,k,D,...Object.values(H).flatMap(Object.values));const G={houses:0,trees:0,cherry:0,green:0,cedar:0,bamboo:0,shrubs:0,flowers:0,paths:0,microparks:0},q=[],ne=[],ce=[],Me=[...Xn,...gc,...pa].map($=>qt($.lat,$.lon));function le($,pe,be=pe+2.4){return!Me.some(we=>we.angleTo($)*$t<be)&&!io($,h,pe)}function ue($,pe,be,we){if(!le($,.8,3.1)||ce.some(Ze=>Ze.angleTo($)*$t<.8))return!1;const Se=e($);{const Ze=new Fe;Yg({add:Ge=>Ze.add(Ge),collide(){}},[{x:0,z:0,scale:be,seed:we,n:7,spread:.65}]),n(Ze,$),u($,Se.forward,.4,.4,3,.65)}return ce.push($),q.push({type:pe,normal:$}),G[pe]++,!0}for(const $ of[-8.5,-6,6,8.5])for(const pe of[-6,-3,0,3,6])G.bamboo<9&&ue(t(p.chimes,$,pe),"bamboo",.85,1320+G.bamboo);for(const[$,pe]of Object.entries(p)){const be=Ke({color:$==="stars"?10398869:$==="water"?11057562:11778969,bands:3,side:vt});c.add(l(pe,0,0,13,14,.018,be));for(const[we,[Se,Ze]]of[[-6,-4.5],[6.2,-4.5],[-6.2,4.2],[6.5,4.8],[-7.5,0],[7.5,0]].entries()){$==="chimes"&&ue(t(pe,Se,Ze),"bamboo",.85,1900+we);const tt=t(pe,Se,Ze);if(io(tt,h,.6))continue;const Ge=new Fe;Zg({add:St=>Ge.add(St)},[{x:0,z:0,r:.43,spread:.9,count:4,seed:1960+we}]),n(Ge,tt),G.shrubs++;const ht=new Fe;for(let St=0;St<5;St++){const At=new De(new an(.09,0),x);At.position.set(Math.sin(St*2.4)*.44,.34,Math.cos(St*2.4)*.44),ht.add(At),ht.add(Mt(.012,.013,.31,4,P,At.position.x,.15,At.position.z)),G.flowers++}r(pe,Se+.65,Ze,ht)}a(pe,-5.5,-5.4,Math.PI/2),a(pe,5.5,-5.4,-Math.PI/2),o(pe,-4.9,6,g.find(we=>we.id===$).name,$==="chimes"?"留意竹叶、月影与落花":$==="water"?"让山泉重新流进莲池":"星、日、花，留在同一条光线上");for(let we=0;we<5;we++){const Se=new De(new an(.35+we%2*.12,0),E);Se.scale.set(1,.65,.8),Se.position.y=.19;const Ze=new Fe;Ze.add(Se),r(pe,-5.3+we*2.6,-6.4,Ze)}}function Y($,pe=640,be=384){const we=document.createElement("canvas");we.width=pe,we.height=be;const Se=we.getContext("2d");$(Se,pe,be);const Ze=new lc(we);return Ze.colorSpace=en,Ze}function ee($,pe,be,we,Se,Ze="#77634d"){if($.save(),$.translate(be,we),$.fillStyle=Ze,$.strokeStyle=Ze,$.lineWidth=Se*.13,pe==="moon")$.beginPath(),$.arc(0,0,Se,Math.PI/3,Math.PI*5/3),$.arc(Se,0,Se,Math.PI*4/3,Math.PI*2/3,!0),$.closePath(),$.fill();else if(pe==="leaf")$.beginPath(),$.moveTo(0,-Se),$.bezierCurveTo(Se*1.2,-Se*.3,Se*.5,Se*.7,0,Se),$.bezierCurveTo(-Se,Se*.3,-Se*.8,-Se*.6,0,-Se),$.fill();else{$.beginPath();const tt=pe==="star"?10:80;for(let Ge=0;Ge<=tt;Ge++){const ht=Ge/tt*dr-Math.PI/2,St=pe==="star"?Ge%2?.43:1:pe==="flower"?.72+.25*Math.cos(ht*5):.85+.15*Math.cos(ht*12);Ge?$.lineTo(Math.cos(ht)*Se*St,Math.sin(ht)*Se*St):$.moveTo(Math.cos(ht)*Se*St,Math.sin(ht)*Se*St)}$.closePath(),$.fill()}$.restore()}function oe($,pe=w,be=.2){const we=new Ks;if($==="moon")we.absarc(0,0,1,Math.PI/3,Math.PI*5/3,!1),we.absarc(1,0,1,Math.PI*4/3,Math.PI*2/3,!0);else if($==="leaf")we.moveTo(0,-1),we.bezierCurveTo(1.2,-.3,.5,.7,0,1),we.bezierCurveTo(-1,.3,-.8,-.6,0,-1);else{const Ze=$==="star"?10:60;for(let tt=0;tt<=Ze;tt++){const Ge=tt/Ze*dr-Math.PI/2,ht=$==="star"?tt%2?.43:1:$==="flower"?.72+.25*Math.cos(Ge*5):.85+.15*Math.cos(Ge*12);tt?we.lineTo(Math.cos(Ge)*ht,Math.sin(Ge)*ht):we.moveTo(Math.cos(Ge)*ht,Math.sin(Ge)*ht)}}we.closePath();const Se=new De(new Vl(we,{depth:.08,bevelEnabled:!1,curveSegments:8}),pe);return Se.scale.setScalar(be),Se}function fe($,pe){const be=new Fe,we=H[$];be.name="puzzle-symbol-"+$,be.userData.puzzleSymbol=$;for(const{commands:Se,detail:Ze}of Fd($)){const tt=new Ks;for(const[At,...sn]of Se)tt[At](...sn.map((ai,Ui)=>Ui%2?-ai:ai));const Ge=new Vl(tt,{depth:.045,bevelEnabled:!1,curveSegments:10}),ht=new De(Ge,we.outline);ht.scale.setScalar(pe*(Ze?1.08:1.12)),be.add(ht);const St=new De(Ge,Ze?we.detail:we.fill);St.scale.setScalar(pe),St.position.z=.025,be.add(St),Ze&&(ht.position.z=.05,St.position.z+=.05)}return al(be),be}function ge($,pe,be,we){const Se=Y((Ge,ht,St)=>{Ge.fillStyle="#e9ddc1",Ge.fillRect(0,0,ht,St),Ge.strokeStyle="#9d8669",Ge.lineWidth=10,Ge.strokeRect(8,8,ht-16,St-16),Ge.textAlign="center",Ge.fillStyle="#655a4b",Ge.font='bold 37px "Microsoft YaHei",sans-serif',Ge.fillText(pe,ht/2,61),be.forEach((At,sn)=>{$==="stars-clue"?pT(Ge,At,155+sn*165,146,43):ee(Ge,At,155+sn*165,146,34),sn<be.length-1&&(Ge.font="34px sans-serif",Ge.fillText("→",235+sn*165,158))}),Ge.font='27px "Microsoft YaHei",sans-serif',we.forEach((At,sn)=>Ge.fillText(At,ht/2,251+sn*46))}),Ze=new Fe;Ze.add(it(2.35,1.45,.12,A,0,1.2,0));for(const Ge of[-.85,.85])Ze.add(it(.1,1.25,.1,_,Ge,.625,0));const tt=new De(new ni(2.21,1.32),Zt({map:Se,side:vt,cache:!1}));return tt.position.set(0,1.2,.08),Ze.add(tt),n(Ze,y($).normal,Math.PI),tt}ge("chimes-clue","风过竹梢，先后有声",["leaf","moon","flower"],["竹叶先应，月影随后，落花收尾","中间叶 → 右边月 → 左边花"]),ge("water-clue","山泉归池",["leaf","flower"],["泉口 → 上游↓ → 转角→ → 池边↓","转动石槽，让水流接回山茶池"]);const Pe=ge("stars-clue","星见之约",["star","sun","flower"],["外环寻星 · 中环见日 · 内环看花","让三种纹样停在石针之下"]);V.push(Pe.material);const Te={hanging:[],bells:[],markers:[],spinner:new Fe,lanterns:[],halos:[]},O=new ca({map:m,color:16764549,transparent:!0,opacity:.72,depthWrite:!1});V.push(O);const B=new Fe;for(const $ of[-4,4])B.add(Mt(.085,.1,3.4,7,_,$,1.7,0));B.add(it(8.4,.14,.2,A,0,3.3,0)),n(B,p.chimes.normal);for(const $ of[-4,4])u(t(p.chimes,$,0),e(t(p.chimes,$,0)).forward,.22,.22,3.4);for(const[$,pe]of["moon","leaf","flower"].entries()){const be=new Fe;be.add(Mt(.015,.015,.75,5,A,0,2.88,0));const we=Mt(.32,.21,.46,10,w,0,2.29,0);be.add(we),be.add(Mt(.35,.35,.05,10,w,0,2.06,0));const Se=oe(pe,A,.17);Se.position.set(0,2.29,-.304),Se.rotation.y=Math.PI,be.add(Se);const Ze=it(.18,.5,.028,x,0,1.72,0);be.add(Ze);const tt=Y(At=>{At.fillStyle="#e9ddc1",At.fillRect(0,0,240,96),At.fillStyle="#675c4b",At.textAlign="center",At.font='bold 45px "Microsoft YaHei",sans-serif',At.fillText(["月纹","叶纹","花纹"][$],120,62)},240,96),Ge=new De(new ni(.64,.25),Zt({map:tt,side:vt,cache:!1}));Ge.position.set(0,1.21,-.03),Ge.rotation.y=Math.PI,be.add(Ge);const ht=new De(new oi(.12,7,5),R);ht.position.set(0,2.67,0),be.add(ht),be.children.forEach(At=>{At.position.y-=3.25}),be.position.y=3.25;const St=n(be,y("chime-"+pe).normal);St.userData.dynamic=!0,St.name="chime-"+pe,Te.hanging.push(be),Te.bells.push(we),Te.markers.push(ht)}for(let $=0;$<4;$++){const pe=oe("leaf",w,.32);pe.position.set(Math.sin($*Math.PI/2)*.42,Math.cos($*Math.PI/2)*.42,0),pe.rotation.z=-$*Math.PI/2,Te.spinner.add(pe)}Te.spinner.position.y=2.2;const X=new Fe;X.add(Mt(.045,.055,2.2,6,_,0,1.1,0)),X.add(Te.spinner);const W=n(X,t(p.chimes,-4.5,3));W.userData.dynamic=!0;for(let $=0;$<5;$++){const pe=new Fe,be=new De(new an(.25,1),R);be.position.y=2.85-.25*Math.sin($*Math.PI/4),pe.add(be);const we=new Bl(O);we.position.copy(be.position),we.scale.setScalar(1.7),pe.add(we);const Se=n(pe,t(p.chimes,-4+$*2,3.3));Se.userData.dynamic=!0,Te.lanterns.push(be),Te.halos.push(we)}const U={tiles:[],flows:[],wheel:new Fe,lotus:new Fe,connected:[!1,!1,!1]},K=new Fe;K.add(it(.7,1,1.1,E,0,.5,0)),K.add(Mt(.16,.16,.5,8,w,.48,.7,0)),r(p.water,-5,2,K,0,.8,1.1,1.1);const te=new Fe;te.add(it(1.45,.13,.72,E,0,.4,0)),te.add(it(1.45,.025,.42,N,0,.48,0)),r(p.water,-3.95,2,te);for(const $ of["water-a","water-b","water-c"]){const pe=new Fe;pe.add(it(2.35,.2,2.35,E,0,.15,0)),pe.add(it(.72,.13,1.38,A,0,.29,.65)),pe.add(it(1.38,.13,.72,A,.65,.29,0));for(const Se of[-.37,.37])pe.add(it(.1,.17,1.35,E,Se,.4,.66));for(const Se of[-.37,.37])pe.add(it(1.35,.17,.1,E,.66,.4,Se));const be=new Fe;be.add(it(.5,.035,1.44,N,0,.39,.64)),be.add(it(1.44,.035,.5,N,.64,.39,0)),pe.add(be),al(pe),al(be);const we=n(pe,y($).normal);we.userData.dynamic=!0,we.name=$,u(y($).normal,e(y($).normal).forward,2.35,2.35,.56),y($).occluder=d.at(-1),U.tiles.push(pe),U.flows.push(be)}c.add(l(p.water,0,-3.55,3.4,3.1,.045,f));for(const[$,pe]of[[-1.9,-3.2],[1.9,-3.2],[-1.5,-5.2],[1.5,-5.2]]){const be=new Fe,we=new De(new an(.47,0),E);we.scale.y=.7,we.position.y=.2,be.add(we),r(p.water,$,pe,be)}for(let $=0;$<6;$++){const pe=oe("leaf",F,.28);pe.rotation.x=-Math.PI/2+.25,pe.rotation.z=$*dr/6,pe.position.set(Math.sin($*dr/6)*.2,.23,Math.cos($*dr/6)*.2),U.lotus.add(pe)}const se=n(U.lotus,t(p.water,0,-3.5));se.userData.dynamic=!0;for(let $=0;$<8;$++){const pe=it(.17,.7,.5,_,0,.51,0),be=new Fe;be.rotation.z=$*dr/8,be.add(pe),U.wheel.add(be)}const Re=Mt(.12,.12,.6,8,w,0,0,0);Re.rotation.x=Math.PI/2,U.wheel.add(Re),U.wheel.position.y=.85;const Be=n(U.wheel,t(p.water,2.1,-3.6));Be.userData.dynamic=!0;const T={rings:[],markers:[],constellation:new Fe,blossoms:[]},b=t(p.stars,0,-2.4),z=new Fe;z.add(Mt(3.35,3.5,.17,48,E,0,.085,0)),n(z,b);for(const[$,pe]of[2.8,2,.95].entries()){const be=new Fe,we=new De(new Qs(pe,.1,6,64),w);we.name="star-ring-surface",we.rotation.x=Math.PI/2,we.position.y=.23,be.add(we);const Se=[.38,.36,.32][$],Ze=[.31,.295,.255][$];["moon","star","flower","sun"].forEach(($n,Oi)=>{const I=new Fe;I.add(Mt(Se,Se,.065,32,k,0,.365,0)),I.add(Mt(Se-.035,Se-.035,.018,32,L,0,.405,0));const Z=fe($n,Ze);Z.rotation.x=-Math.PI/2,Z.position.y=.43,I.add(Z),I.position.set(Math.sin(Oi*Math.PI/2)*pe,0,Math.cos(Oi*Math.PI/2)*pe),be.add(I)}),al(be);const tt=n(be,b);tt.userData.dynamic=!0,tt.name="star-ring-"+$,T.rings.push(be);const Ge=new gt;Ge.setAttribute("position",new ut([-.16,.43,pe+Se+.29,.16,.43,pe+Se+.29,0,.43,pe+Se+.04],3)),Ge.computeVertexNormals();const ht=new De(Ge,D);ht.name="star-fixed-pointer-"+$;const St=new Fe;St.add(ht),n(St,b);const At=["stars-outer","stars-middle","stars-inner"][$],sn=new Fe;sn.add(Mt(.38,.45,.8,8,E,0,.4,0)),sn.add(Mt(.33,.33,.035,32,L,0,.825,0));const ai=fe(["star","sun","flower"][$],.235);ai.position.set(0,.85,0),ai.rotation.x=-Math.PI/2,sn.add(ai);const Ui=new De(new Qs(.35,.025,5,32),R);Ui.position.set(0,.85,0),Ui.rotation.x=-Math.PI/2,sn.add(Ui);const _o=Y($n=>{$n.fillStyle="#ded7bf",$n.fillRect(0,0,240,96),$n.fillStyle="#625b4d",$n.textAlign="center",$n.font='bold 48px "Microsoft YaHei",sans-serif',$n.fillText(["外环","中环","内环"][$],120,65)},240,96),rr=new De(new ni(.55,.22),Zt({map:_o,side:vt,cache:!1}));rr.position.set(0,.5,.397),rr.name="star-control-label-"+$,sn.add(rr);const xo=n(sn,y(At).normal);xo.userData.dynamic=!0,u(y(At).normal,e(y(At).normal).forward,.9,.9,.85),y(At).occluder=d.at(-1),T.markers.push(Ui)}const J=[[-2.8,3.1,0],[-1.5,4,-.8],[0,3.4,-.5],[1.6,4.4,-.5],[2.8,3.3,0]],he=new xa(new gt().setFromPoints(J.map($=>new C(...$))),new Pr({color:16766859}));T.constellation.add(he);for(const $ of J){const pe=new De(new oi(.085,6,5),S);pe.position.set(...$),T.constellation.add(pe)}const ie=n(T.constellation,b);ie.userData.dynamic=!0;for(let $=0;$<8;$++){const pe=oe("flower",S,.15);pe.rotation.x=-Math.PI/2;const be=new Fe;pe.position.y=.12,be.add(pe);const we=n(be,t(p.stars,Math.sin($*dr/8)*4.4,-2.4+Math.cos($*dr/8)*4.4));we.userData.dynamic=!0,T.blossoms.push(pe)}const Ee=new Fe;Ee.name="puzzle-celebration",Ee.visible=!1;const ve=Zt({color:16767377,transparent:!0,depthWrite:!1,side:vt,cache:!1}),ke=Zt({color:16767377,transparent:!0,depthWrite:!1,side:vt,cache:!1});V.push(ve,ke);const Ne=new wn(new ni(.12,.23),ve,72);Ne.frustumCulled=!1,Ne.count=0,Ee.add(Ne);const _e=Array.from({length:2},()=>{const $=new De(new Ma(.94,1,64),ke);return $.rotation.x=-Math.PI/2,$.position.y=.18,Ee.add($),$}),Ie=n(Ee,p.chimes.normal);Ie.userData.dynamic=!0;const Qe=new Rt,$e=[-1/0,-1/0,-1/0],Le=U.tiles.map($=>Hh($.rotation)),ot=T.rings.map($=>Hh($.rotation,{direction:-1})),j=[...Le,...ot];let ye=0,Ce=null,Ve=-1/0,xe=null;function de(){return{district:xe,active:Ee.visible,age:ye-Ve,particles:Ee.visible?Ne.count:0,rings:Ee.visible?_e.filter($=>$.visible).length:0}}function We($){if(!$?.ok||!$.changed)return!1;const pe=$.cue==="solve-chimes"?"flower":$.cue?.startsWith("chime-")?$.cue.slice(6):null;if(pe&&($e[["moon","leaf","flower"].indexOf(pe)]=ye),!$.completed||!p[$.district])return!1;const be=$.district==="water"?Le:$.district==="stars"?ot:[],we=Math.max(0,...be.map(Ze=>Ze.remaining));Ve=ye+we,xe=$.district;const Se=p[$.district];return Ie.position.copy(Se.position),Ie.quaternion.copy(Se.quaternion),Ee.position.set($.district==="water"?-1:0,0,$.district==="stars"?-2.4:0),Ee.visible=we===0,Ne.count=we===0?72:0,_e.forEach(Ze=>{Ze.visible=we===0}),!0}function lt($){const pe=$.water||{},be=$.stars||{},we=pe.turns||Zl,Se=we.map(tt=>[tt%4,(tt+1)%4]);U.connected[0]=!Le[0].moving&&Se[0].includes(3),U.connected[1]=U.connected[0]&&!Le[1].moving&&Se[0].includes(2)&&Se[1].includes(0),U.connected[2]=U.connected[1]&&!Le[2].moving&&Se[1].includes(1)&&Se[2].includes(3),U.flows.forEach((tt,Ge)=>{tt.visible=U.connected[Ge]}),U.lotus.visible=!!pe.solved&&Le.every(tt=>!tt.moving);const Ze=!!be.solved&&ot.every(tt=>!tt.moving);T.markers.forEach(tt=>{tt.material=Ze?S:R}),T.constellation.visible=Ze,T.blossoms.forEach(tt=>{tt.visible=Ze})}function Et($,{instant:pe=!1}={}){pe&&(Ve=-1/0,xe=null,Ee.visible=!1,Ne.count=0,$e.fill(-1/0)),Ce=$;const be=$?.puzzles||{},we=be.chimes||{},Se=be.water||{},Ze=be.stars||{},tt=Math.max(0,Math.min(3,we.progress||0));Te.markers.forEach((Ge,ht)=>{Ge.material=[1,0,2].slice(0,tt).includes(ht)?S:R}),Te.bells.forEach(Ge=>{Ge.material=we.solved?S:w}),Te.lanterns.forEach(Ge=>{Ge.material=we.solved?S:R}),Te.halos.forEach(Ge=>{Ge.visible=!!we.solved}),Le.forEach((Ge,ht)=>Ge.sync((Se.turns||Zl)[ht],{instant:pe})),ot.forEach((Ge,ht)=>Ge.sync((Ze.turns||[0,0,0])[ht],{instant:pe})),lt(be)}return{interactions:M,regions:g,placements:q,houseNormals:ne,treeNormals:ce,chimes:Te,water:U,stars:T,rewardMaterials:V,stats:()=>({...G}),sync:Et,feedback:We,feedbackState:de,update($,pe=Ce){ye+=$,Et(pe);const be=pe?.puzzles||{};j.forEach(Se=>Se.update($)),lt(be);const we=ye-Ve;if(Te.hanging.forEach((Se,Ze)=>{const tt=ye-$e[Ze],Ge=tt<2.8?Math.cos(tt*16)*.25*Math.exp(-tt*1.5):0,ht=we-.8,St=xe==="chimes"&&ht>=0&&we<5?Math.sin(ht*8-Ze*.7)*.14*Math.max(0,1-we/5):0;Se.rotation.z=Math.sin(ye*1.7+Ze)*(be.chimes?.solved?.07:.012)+Ge+St}),Ee.visible=we>=0&&we<5,Ee.visible){Ne.count=72,ve.opacity=Math.min(1,(5-we)/1.4),ke.opacity=.7*Math.max(0,1-we/3.5),_e.forEach((Se,Ze)=>{const tt=we-Ze*.35;Se.visible=tt>=0&&tt<3.5,Se.scale.setScalar(1+Math.max(0,tt)*1.8)});for(let Se=0;Se<72;Se++){const Ze=Se*2.39996+we*.3,tt=.5+Se%9*.36+we*.28;Qe.position.set(Math.cos(Ze)*tt,.7+Se%7*.28+we*(.45+Se%3*.12),Math.sin(Ze)*tt),Qe.rotation.set(we+Se,we*.7+Se,we*.8),Qe.scale.setScalar(.75+Se%4*.16),Qe.updateMatrix(),Ne.setMatrixAt(Se,Qe.matrix)}Ne.instanceMatrix.needsUpdate=!0}else Ne.count=0;be.chimes?.solved&&(Te.spinner.rotation.z+=$*1.8),U.lotus.visible&&(U.wheel.rotation.z-=$*1.15,U.lotus.position.y=Math.sin(ye*1.5)*.035),T.constellation.rotation.y=Math.sin(ye*.22)*.035}}}function al(i){const e=new Map;for(const t of[...i.children]){if(!t.isMesh||Array.isArray(t.material))continue;const n=e.get(t.material)||[];n.push(t),e.set(t.material,n)}for(const[t,n]of e){if(n.length<2)continue;const r=n.map(a=>(a.updateMatrix(),(a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone()).applyMatrix4(a.matrix))),s=mc(r,!1);if(r.forEach(a=>a.dispose()),!s)continue;const o=new De(s,t);o.castShadow=o.receiveShadow=!0,n.forEach(a=>a.removeFromParent()),i.add(o)}}const Kl=$t,vT=new C(0,1,0),ll=new Oe(et.silk),Es=new Oe(9600386),_T=et.stone,fr=et.oxblood;function xT(i,e=0,t=0,n){const r=i.clone().normalize(),s=Tt(r,vT).applyAxisAngle(r,e),o=ir(r,s);return{normal:r,forward:s,right:new C(1,0,0).applyQuaternion(o),position:r.clone().multiplyScalar(n(r)+t),quaternion:o}}function Wr(i,e,t){const n=i.right.clone().multiplyScalar(e).addScaledVector(i.forward,t),r=n.length();return r<1e-8?i.normal.clone():i.normal.clone().multiplyScalar(Math.cos(r/Kl)).addScaledVector(n.multiplyScalar(1/r),Math.sin(r/Kl)).normalize()}function yT(i,e,t,n,r,s,o,a){const l=Math.max(1,Math.ceil(n/.65)),c=Math.max(1,Math.ceil(r/.65)),u=new ni(n,r,l,c),h=u.attributes.position;for(let m=0;m<h.count;m++){const v=Wr(i,e+h.getX(m),t+h.getY(m)),g=a(v)+s;h.setXYZ(m,v.x*g,v.y*g,v.z*g)}u.computeVertexNormals();const d=new De(u,o),f=u.index;for(let m=0;m<f.count;m+=3){const v=f.getX(m);f.setX(m,f.getX(m+2)),f.setX(m+2,v)}return u.computeVertexNormals(),d.receiveShadow=!0,d}function MT(i,e=""){const t=document.createElement("canvas");t.width=512,t.height=160;const n=t.getContext("2d");n.fillStyle="#843b35",n.fillRect(0,0,512,160),n.strokeStyle="#eaba73",n.lineWidth=4,n.strokeRect(7,7,498,146),n.fillStyle="#ffe7bc",n.textAlign="center",n.textBaseline="middle",n.font='600 47px "Songti SC","SimSun",serif',n.fillText(i,256,e?61:82,470),e&&(n.font='23px "Microsoft YaHei",sans-serif',n.fillText(e,256,119,470));const r=new lc(t);return r.colorSpace=en,r}function ST(){const e=new Uint8Array(4096);for(let n=0;n<32;n++)for(let r=0;r<32;r++){const s=Math.hypot((r+.5)/32*2-1,(n+.5)/32*2-1),o=(r+n*32)*4;e[o]=e[o+1]=e[o+2]=255,e[o+3]=Math.round(Math.pow(Math.max(0,1-s),2.6)*255)}const t=new _a(e,32,32);return t.needsUpdate=!0,t}function wT(i,e){const{sampleRadius:t}=e,n=(B,X,W)=>xT(B,X,W,t),r=(B,X,W,U,K,te,se)=>yT(B,X,W,U,K,te,se,t),s=new Fe;s.name="sakura-lantern-planet",i.add(s);const o=iT(),a=[e.footprint],l=[],c=[],u=[],h=new Fe;s.add(h);const d=e.attach(s,(B,X,W,U,K)=>{const te=new Fe,se=new C(..._r(B,W));Np({add:Re=>te.add(Re)},[{x:0,y:0,z:0,scale:U*Qi,seed:502,collide:!1}]),M(te,se,K,Go(X)-t(se))}),f=new Fe;s.add(f);const m=Ke({color:_T,bands:3,side:vt}),v=e.water.material,g=Ke({color:10922651,bands:3});function p(B,X,W,U,K=3,te){const se={normal:B.clone(),forward:Tt(B,X),width:W,depth:U,height:K};te&&(se.radius=te),a.push(se);const Re=te?new rn(te,te,K,8):new ri(W,K,U),Be=new De(Re,new Wt({side:vt})),T=n(B);return Be.quaternion.copy(ir(B,se.forward)),Be.position.copy(T.position).addScaledVector(B,K/2),Be.visible=!1,Be.name="collision-proxy",f.add(Be),Be.updateMatrixWorld(!0),d.push(Be),se}function M(B,X,W=0,U=0){const K=new Fe,te=n(X,W,U);return K.position.copy(te.position),K.quaternion.copy(te.quaternion),K.add(B),h.add(K),K}function y(B,X,W,U,K=0,te=0,se=0,Re=1){const Be=Wr(B,X,W);if(te>4&&se>4){const T=(te*te+se*se)/(8*Kl)+.12;U.add(it(te+.1,T+.1,se+.1,g,0,-T/2,0))}return M(U,Be,K),te&&p(Be,n(Be,K).forward,te,se,Re),U}function _(B,X,W,U=1,K=1,te=!1){const se=Wr(B,X,W),Re=new Fe;if((te?$b:Np)({add:T=>Re.add(T),collide(){}},[{x:0,z:0,y:0,scale:U,seed:K,collide:!1}]),!te&&K%3!==1){const T=Ib();T.scale.setScalar(U),T.rotation.y=K*1.37,Re.add(T)}return e.water.tree(se,U,te),M(Re,se),p(se,n(se).forward,.4*U,.4*U,2.5*U,.23*U),te||u.push({normal:se,frame:n(se),scale:U}),Re}function A(B,X,W,U=0){const K=new Fe,te=Ke({color:fr,bands:3}),se=Ke({color:7828869,bands:3});for(let Re=0;Re<4;Re++)K.add(it(1.7,.075,.13,te,0,.48,-.23+Re*.15));for(const Re of[-1,1])K.add(it(.08,.48,.55,se,Re*.62,.24,0)),K.add(it(.07,.74,.07,se,Re*.62,.7,-.27));for(const Re of[.76,.96])K.add(it(1.75,.13,.06,te,0,Re,-.27));y(B,X,W,K,U,1.85,.65,1.05)}function E(B,X,W,U,K="",te=0){const se=new Fe;se.add(it(.12,1.65,.12,Ke({color:fr}),0,.825,0));const Re=Zt({map:MT(U,K),cache:!1}),Be=new De(new ri(2.35,.74,.1),[Ke({color:fr}),Ke({color:fr}),Ke({color:fr}),Ke({color:fr}),Re,Re]);Be.position.set(0,1.5,.07),se.add(Be),y(B,X,W,se,te)}function w(B,X,W,U,K,te=0,se=.21){const Re=Vh({x:0,y:U,z:0,r:se,drop:.3,variant:te,lit:!1});return Re.userData.glow.color.copy(Es),y(B,X,W,Re),l.push({material:Re.userData.glow,district:K,amount:0,delay:te*.08}),Re}const P=([B,X])=>{const{lat:W,lon:U}=nn([B,X]);return n(qt(W,U))};for(const{x:B,z:X,nx:W,nz:U,lift:K,scale:te}of e.hangings){const se=Nb();se.scale.setScalar(te*Qi),M(se,new C(..._r(B,X)),Math.atan2(-W,-U),K*Qi)}for(const[B,X]of[[[615,704],.8],[[653,759],.91]]){const W=n(P(B).normal,Math.PI/2),U=Db();U.scale.setScalar(X),M(U,W.normal,Math.PI/2);for(const K of[-1,1]){const te=Wr(W,K*2.86*X,0);p(te,W.forward,.78*X,.78*X,3.5*X,.39*X)}}for(const[B,X]of[[601,695],[615,716],[644,754],[674,752],[710,766],[780,753],[795,769]].entries()){const W=P(X);e.footprint.contact(W.normal,.25)||y(W,0,0,Ub(),B%2?-.32:Math.PI-.32,.2,.2,3.5)}for(const[B,X]of[[591,702],[598,710],[618,702],[647,750],[656,768],[681,769],[702,752],[727,752],[756,753],[781,769],[824,747],[807,778],[836,702]].entries()){const W=P(X);e.footprint.contact(W.normal,1.1)||_(W,0,0,.9+B%3*.14,501+B)}const x=P([710,707]);_(x,0,0,1.6,190).name="ancient-sakura";for(const B of zh){const X=n(qt(B.lat,B.lon));for(const[W,U]of[-3,0,3].entries())w(X,U,2.8,2.6,B.id,W,.19)}const S=oT({localFrame:n,offset:Wr,put:M,prop:y,tree:_,sign:E,curveRect:r,staticRoot:h,addFootprint:p,footprints:a,obstacles:d,stoneMaterial:m,waterMaterial:v,colorRevival:o,sampleRadius:t}),R=ST(),N=gT({localFrame:n,offset:Wr,put:M,prop:y,tree:_,sign:E,bench:A,curveRect:r,staticRoot:h,addFootprint:p,footprints:a,obstacles:d,waterMaterial:v,glowMap:R,sampleRadius:t});for(const B of Xn){const X=qt(B.lat,B.lon),W=n(X),U=new Fe;U.name="target:"+B.id;const K=new Fe;if(B.id==="shrine")Kb({add:z=>K.add(z),collide(){}},{x:0,y:0,z:0,scale:1.25});else{K.add(Mt(.14,.19,.2,8,Ke({color:9277318}),0,.1,0)),K.add(Mt(.055,.08,2.1,8,Ke({color:fr}),0,1.15,0)),K.add(it(.7,.07,.09,Ke({color:fr}),.2,2.2,0));const z=Vh({x:.4,y:2.08,z:0,r:.3,drop:.15,variant:B.district==="market"?1:0,lit:!1});z.userData.glow.color.copy(Es),U.add(z),U.userData.glow=z.userData.glow}U.add(K);const te=B.id==="shrine"?1.81:1.77;if(B.id==="shrine"){const z=new De(new oi(.17,10,8),Zt({color:10193301,cache:!1}));z.position.y=te,U.add(z),U.userData.glow=z.material}const se=new Bl(new ca({map:R,color:16763251,transparent:!0,opacity:.2,depthWrite:!1}));se.position.set(B.id==="shrine"?0:.4,te,0),se.scale.setScalar(2.2),U.add(se);const Re=new De(new an(.09,0),Zt({color:16771518,cache:!1}));Re.position.set(0,2.8,0),U.add(Re);const Be=M(U,X);Be.userData.dynamic=!0;const T=W.position.clone(),b=T.clone().addScaledVector(X,te).addScaledVector(W.right,B.id==="shrine"?0:.4);c.push({...B,normal:X,position:T,focus:b,group:Be,material:U.userData.glow,halo:se,cue:Re,amount:0,wanted:!1})}const F=[];h.traverse(B=>{B.isMesh&&B.material?.isShaderMaterial&&F.push(B)});for(const B of F)B.removeFromParent();bT(h);const V=[0,1].map(()=>{const B=new Ag(16764298,0,5.5,2);return s.add(B),B}),H=190,L=new wn(Pb(),Zt({color:16765146,side:vt}),H);L.name="radial-petals",L.frustumCulled=!1,s.add(L);const k=Array.from({length:H},(B,X)=>({anchor:u[X%u.length],phase:X*.618%1,x:Math.sin(X*8.2)*2.2,z:Math.cos(X*4.7)*2.2,speed:.13+X%5*.025})),D=new Rt,G=new wn(new an(.035,0),Zt({color:16768928}),32);G.frustumCulled=!1,G.count=0,s.add(G);const q=new De(new an(.085,1),Zt({color:16770216}));q.name="light-orb",q.visible=!1,s.add(q);const ne=new Bl(new ca({map:R,color:16764541,transparent:!0,opacity:.9,depthWrite:!1}));ne.scale.setScalar(.85),q.add(ne);const ce=Ab(s,t);let Me=null,le=0,ue=0,Y=-10,ee=c[0].normal,oe=n(qt(Jo.lat,Jo.lon)).position,fe=new Set,ge={river:0,market:0,garden:0,shrine:0};function Pe(){const B=c.filter(X=>X.amount>.01).sort((X,W)=>X.position.distanceToSquared(oe)-W.position.distanceToSquared(oe));for(let X=0;X<2;X++){const W=B[X],U=V[X];if(!W||W.position.distanceTo(oe)>7){U.intensity=0;continue}U.position.copy(W.focus).addScaledVector(W.normal,.1),U.intensity=5.5*W.amount}}const Te={group:s,root:s,radius:Kl,footprints:a,obstacles:d,lamps:c,colorRevival:o,exploration:S,expanded:N,candles:ce,interactions:[ce.interaction,...S.interactions,...N.interactions],get navigationRevision(){return S.navigationRevision},sampleRadius:t,district(B){return[...N.regions,...zh.map(W=>({...W,normal:qt(W.lat,W.lon)}))].sort((W,U)=>W.normal.distanceToSquared(B)-U.normal.distanceToSquared(B))[0].name},sync(B,{instant:X=!1}={}){X&&(Me=null,q.visible=!1,Y=-1/0,G.count=0);const W=new Set(B?.lit||[]);fe=W,o.sync([...W],{instant:X}),S.sync(B,{instant:X}),N.sync(B,{instant:X}),ce.sync(B,{instant:X});for(const U of c)U.wanted=W.has(U.id),X&&(U.amount=U.wanted?1:0,U.material.color.copy(U.wanted?ll:Es),U.halo.material.opacity=U.wanted?.85:.16);for(const U of["river","market","garden"])ge[U]=Xn.filter(K=>K.district===U&&K.id!=="tutorial").every(K=>W.has(K.id))?1:0;if(ge.shrine=W.has("shrine")?1:0,X)for(const U of l)U.amount=ge[U.district]||0,U.material.color.copy(U.base||Es).lerp(ll,U.amount);Pe()},setView(B){oe.copy(B),Pe()},setFinale(B){ue=bt.clamp(B,0,1)},startLight(B,X,W=.6){const U=c.find(se=>se.id===B);if(!U)return!1;const K=X.clone(),te=U.focus.clone();return Me={start:K,end:te,control:K.clone().add(te).multiplyScalar(.5).addScaledVector(U.normal,.48),at:le,duration:W},q.position.copy(K),q.visible=!0,!0},burst(B){const X=c.find(W=>W.id===B);X&&(ee=X.normal.clone(),Y=le)},update(B,X){if(le+=B,e.water.time.value=le,o.update(B),S.update(B,X),N.update(B,X),ce.update(B,oe),Me){const U=bt.clamp((le-Me.at)/Me.duration,0,1),K=1-U;q.position.copy(Me.start).multiplyScalar(K*K).addScaledVector(Me.control,2*K*U).addScaledVector(Me.end,U*U),q.scale.setScalar(.85+.15*Math.sin(Math.PI*U)),U>=1&&(Me=null,q.visible=!1)}for(const U of c)U.amount=bt.damp(U.amount,U.wanted?1:0,5,B),U.material.color.copy(Es).lerp(ll,U.amount),U.halo.material.opacity=.14+.67*U.amount,U.halo.scale.setScalar(1.7+U.amount*.65),U.cue.position.y=2.8+Math.sin(le*2.3+U.lon)*.08,U.cue.visible=!U.wanted&&(U.id==="tutorial"||fe.has("tutorial"))&&(U.id!=="shrine"||fe.size>=7);for(const U of l){const K=ge[U.district]||0;U.amount=bt.damp(U.amount,K,2.2,B),U.material.color.copy(U.base||Es).lerp(ll,bt.smoothstep(U.amount,Math.min(.35,U.delay),1))}for(let U=0;U<k.length;U++){const K=k[U],te=K.anchor,se=(K.phase+le*K.speed)%1,Re=K.x+Math.sin(le*.7+U)*.55,Be=K.z+Math.cos(le*.5+U)*.3,T=Wr(te.frame,Re,Be);D.position.copy(T).multiplyScalar(t(T)+.15+(1-se)*5*te.scale),D.quaternion.copy(ir(T,te.frame.forward)).multiply(new Je().setFromEuler(new vn(le*.7+U,le*.5,Math.sin(U)*.9))),D.scale.setScalar(.75+ue*.7),D.updateMatrix(),L.setMatrixAt(U,D.matrix)}L.instanceMatrix.needsUpdate=!0;const W=le-Y;if(G.count=W>=0&&W<1.5?32:0,G.count){const U=n(ee);for(let K=0;K<32;K++){const te=K*2.3999,se=W*(.7+K%5*.15);D.position.copy(U.position).addScaledVector(U.normal,1.6+W*.6-W*W*.3).addScaledVector(U.right,Math.cos(te)*se).addScaledVector(U.forward,Math.sin(te)*se),D.quaternion.identity(),D.scale.setScalar(Math.max(.05,1-W/1.5)),D.updateMatrix(),G.setMatrixAt(K,D.matrix)}G.instanceMatrix.needsUpdate=!0}Pe()},stats(){return{footprints:a.length,lamps:c.length,decorativeLanterns:l.length}}},O=o.attach(s,{excludeMaterials:[...c.flatMap(B=>[B.material,B.cue.material]),...N.rewardMaterials],excludeObjects:[q,G,ce.group,S.foxfire.group]});for(const B of l)B.material=O.get(B.material)||B.material;return s.updateMatrixWorld(!0),Te.update(0,{lit:[]}),Te}function bT(i){i.updateWorldMatrix(!0,!0);const e=i.matrixWorld.clone().invert(),t=new Ye,n=new Map,r=new Map,s=new Set;i.traverse(a=>{a.userData.dynamic&&s.add(a)});const o=a=>{for(let l=a;l&&l!==i;l=l.parent)if(s.has(l))return!0;return!1};i.traverse(a=>{if(!a.isMesh||!a.visible||o(a)||Array.isArray(a.material)||a.material.transparent||a.material.map||a.material.isShaderMaterial)return;const l=a.material,c=`${l.uuid}|${a.castShadow}|${a.receiveShadow}`;if(a.isInstancedMesh){const u=c+"|"+a.geometry.attributes.position.count,h=r.get(u)||[];h.push(a),r.set(u,h)}else{const u=n.get(c)||[];u.push(a),n.set(c,u)}});for(const a of n.values()){if(a.length<2)continue;const l=a.map(d=>{t.multiplyMatrices(e,d.matrixWorld);const f=d.geometry.index?d.geometry.toNonIndexed():d.geometry.clone();return f.applyMatrix4(t),f}),c=Object.keys(l[0].attributes).filter(d=>l.every(f=>f.attributes[d]));for(const d of l)for(const f of Object.keys(d.attributes))c.includes(f)||d.deleteAttribute(f);const u=mc(l,!1);for(const d of l)d.dispose();if(!u)continue;const h=new De(u,a[0].material);h.castShadow=a[0].castShadow,h.receiveShadow=a[0].receiveShadow,h.name="planet-material-batch",i.add(h);for(const d of a)d.removeFromParent()}for(const a of r.values()){if(a.length<2)continue;const l=a.reduce((d,f)=>d+f.count,0),c=a[0],u=new wn(c.geometry,c.material,l);let h=0;for(const d of a){const f=new Ye().multiplyMatrices(e,d.matrixWorld);for(let m=0;m<d.count;m++)d.getMatrixAt(m,t),u.setMatrixAt(h++,t.premultiply(f));d.removeFromParent()}u.castShadow=c.castShadow,u.receiveShadow=c.receiveShadow,u.name="planet-blossom-instances",i.add(u),u.computeBoundingSphere()}}class TT extends fo{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new PT(t)}),this.register(function(t){return new IT(t)}),this.register(function(t){return new zT(t)}),this.register(function(t){return new VT(t)}),this.register(function(t){return new HT(t)}),this.register(function(t){return new DT(t)}),this.register(function(t){return new NT(t)}),this.register(function(t){return new UT(t)}),this.register(function(t){return new OT(t)}),this.register(function(t){return new CT(t)}),this.register(function(t){return new FT(t)}),this.register(function(t){return new LT(t)}),this.register(function(t){return new kT(t)}),this.register(function(t){return new BT(t)}),this.register(function(t){return new AT(t)}),this.register(function(t){return new GT(t)}),this.register(function(t){return new WT(t)})}load(e,t,n,r){const s=this;let o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){const c=Ko.extractUrlBase(e);o=Ko.resolveURL(c,this.path)}else o=Ko.extractUrlBase(e);this.manager.itemStart(e);const a=function(c){r?r(c):console.error(c),s.manager.itemError(e),s.manager.itemEnd(e)},l=new Tg(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{s.parse(c,o,function(u){t(u),s.manager.itemEnd(e)},a)}catch(u){a(u)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,r){let s;const o={},a={},l=new TextDecoder;if(typeof e=="string")s=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===i0){try{o[xt.KHR_BINARY_GLTF]=new XT(e)}catch(h){r&&r(h);return}s=JSON.parse(o[xt.KHR_BINARY_GLTF].content)}else s=JSON.parse(l.decode(e));else s=e;if(s.asset===void 0||s.asset.version[0]<2){r&&r(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const c=new rE(s,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){const h=this.pluginCallbacks[u](c);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[h.name]=h,o[h.name]=!0}if(s.extensionsUsed)for(let u=0;u<s.extensionsUsed.length;++u){const h=s.extensionsUsed[u],d=s.extensionsRequired||[];switch(h){case xt.KHR_MATERIALS_UNLIT:o[h]=new RT;break;case xt.KHR_DRACO_MESH_COMPRESSION:o[h]=new qT(s,this.dracoLoader);break;case xt.KHR_TEXTURE_TRANSFORM:o[h]=new $T;break;case xt.KHR_MESH_QUANTIZATION:o[h]=new jT;break;default:d.indexOf(h)>=0&&a[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,r)}parseAsync(e,t){const n=this;return new Promise(function(r,s){n.parse(e,t,r,s)})}}function ET(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}const xt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class AT{constructor(e){this.parser=e,this.name=xt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const e=this.parser,t=this.parser.json.nodes||[];for(let n=0,r=t.length;n<r;n++){const s=t[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(e){const t=this.parser,n="light:"+e;let r=t.cache.get(n);if(r)return r;const s=t.json,l=((s.extensions&&s.extensions[this.name]||{}).lights||[])[e];let c;const u=new Oe(16777215);l.color!==void 0&&u.setRGB(l.color[0],l.color[1],l.color[2],In);const h=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Uh(u),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Ag(u),c.distance=h;break;case"spot":c=new Ux(u),c.distance=h,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Si(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),r=Promise.resolve(c),t.cache.add(n,r),r}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){const t=this,n=this.parser,s=n.json.nodes[e],a=(s.extensions&&s.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}}class RT{constructor(){this.name=xt.KHR_MATERIALS_UNLIT}getMaterialType(){return Wt}extendParams(e,t,n){const r=[];e.color=new Oe(1,1,1),e.opacity=1;const s=t.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){const o=s.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],In),e.opacity=o[3]}s.baseColorTexture!==void 0&&r.push(n.assignTexture(e,"map",s.baseColorTexture,en))}return Promise.all(r)}}class CT{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){const r=this.parser.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const s=r.extensions[this.name].emissiveStrength;return s!==void 0&&(t.emissiveIntensity=s),Promise.resolve()}}class PT{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Ni}extendMaterialParams(e,t){const n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const s=[],o=r.extensions[this.name];if(o.clearcoatFactor!==void 0&&(t.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(s.push(n.assignTexture(t,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){const a=o.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new me(a,a)}return Promise.all(s)}}class IT{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_DISPERSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Ni}extendMaterialParams(e,t){const r=this.parser.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const s=r.extensions[this.name];return t.dispersion=s.dispersion!==void 0?s.dispersion:0,Promise.resolve()}}class LT{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Ni}extendMaterialParams(e,t){const n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const s=[],o=r.extensions[this.name];return o.iridescenceFactor!==void 0&&(t.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(t.iridescenceIOR=o.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),o.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(s)}}class DT{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_SHEEN}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Ni}extendMaterialParams(e,t){const n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const s=[];t.sheenColor=new Oe(0,0,0),t.sheenRoughness=0,t.sheen=1;const o=r.extensions[this.name];if(o.sheenColorFactor!==void 0){const a=o.sheenColorFactor;t.sheenColor.setRGB(a[0],a[1],a[2],In)}return o.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&s.push(n.assignTexture(t,"sheenColorMap",o.sheenColorTexture,en)),o.sheenRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(s)}}class NT{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Ni}extendMaterialParams(e,t){const n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const s=[],o=r.extensions[this.name];return o.transmissionFactor!==void 0&&(t.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&s.push(n.assignTexture(t,"transmissionMap",o.transmissionTexture)),Promise.all(s)}}class UT{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_VOLUME}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Ni}extendMaterialParams(e,t){const n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const s=[],o=r.extensions[this.name];t.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&s.push(n.assignTexture(t,"thicknessMap",o.thicknessTexture)),t.attenuationDistance=o.attenuationDistance||1/0;const a=o.attenuationColor||[1,1,1];return t.attenuationColor=new Oe().setRGB(a[0],a[1],a[2],In),Promise.all(s)}}class OT{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_IOR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Ni}extendMaterialParams(e,t){const r=this.parser.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const s=r.extensions[this.name];return t.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}}class FT{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_SPECULAR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Ni}extendMaterialParams(e,t){const n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const s=[],o=r.extensions[this.name];t.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&s.push(n.assignTexture(t,"specularIntensityMap",o.specularTexture));const a=o.specularColorFactor||[1,1,1];return t.specularColor=new Oe().setRGB(a[0],a[1],a[2],In),o.specularColorTexture!==void 0&&s.push(n.assignTexture(t,"specularColorMap",o.specularColorTexture,en)),Promise.all(s)}}class BT{constructor(e){this.parser=e,this.name=xt.EXT_MATERIALS_BUMP}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Ni}extendMaterialParams(e,t){const n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const s=[],o=r.extensions[this.name];return t.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&s.push(n.assignTexture(t,"bumpMap",o.bumpTexture)),Promise.all(s)}}class kT{constructor(e){this.parser=e,this.name=xt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:Ni}extendMaterialParams(e,t){const n=this.parser,r=n.json.materials[e];if(!r.extensions||!r.extensions[this.name])return Promise.resolve();const s=[],o=r.extensions[this.name];return o.anisotropyStrength!==void 0&&(t.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(t.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&s.push(n.assignTexture(t,"anisotropyMap",o.anisotropyTexture)),Promise.all(s)}}class zT{constructor(e){this.parser=e,this.name=xt.KHR_TEXTURE_BASISU}loadTexture(e){const t=this.parser,n=t.json,r=n.textures[e];if(!r.extensions||!r.extensions[this.name])return null;const s=r.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,s.source,o)}}class VT{constructor(e){this.parser=e,this.name=xt.EXT_TEXTURE_WEBP}loadTexture(e){const t=this.name,n=this.parser,r=n.json,s=r.textures[e];if(!s.extensions||!s.extensions[t])return null;const o=s.extensions[t],a=r.images[o.source];let l=n.textureLoader;if(a.uri){const c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}}class HT{constructor(e){this.parser=e,this.name=xt.EXT_TEXTURE_AVIF}loadTexture(e){const t=this.name,n=this.parser,r=n.json,s=r.textures[e];if(!s.extensions||!s.extensions[t])return null;const o=s.extensions[t],a=r.images[o.source];let l=n.textureLoader;if(a.uri){const c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}}class GT{constructor(e){this.name=xt.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){const t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){const r=n.extensions[this.name],s=this.parser.getDependency("buffer",r.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(a){const l=r.byteOffset||0,c=r.byteLength||0,u=r.count,h=r.byteStride,d=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(u,h,d,r.mode,r.filter).then(function(f){return f.buffer}):o.ready.then(function(){const f=new ArrayBuffer(u*h);return o.decodeGltfBuffer(new Uint8Array(f),u,h,d,r.mode,r.filter),f})})}else return null}}class WT{constructor(e){this.name=xt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){const t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;const r=t.meshes[n.mesh];for(const c of r.primitives)if(c.mode!==Qn.TRIANGLES&&c.mode!==Qn.TRIANGLE_STRIP&&c.mode!==Qn.TRIANGLE_FAN&&c.mode!==void 0)return null;const o=n.extensions[this.name].attributes,a=[],l={};for(const c in o)a.push(this.parser.getDependency("accessor",o[c]).then(u=>(l[c]=u,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{const u=c.pop(),h=u.isGroup?u.children:[u],d=c[0].count,f=[];for(const m of h){const v=new Ye,g=new C,p=new Je,M=new C(1,1,1),y=new wn(m.geometry,m.material,d);for(let _=0;_<d;_++)l.TRANSLATION&&g.fromBufferAttribute(l.TRANSLATION,_),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,_),l.SCALE&&M.fromBufferAttribute(l.SCALE,_),y.setMatrixAt(_,v.compose(g,p,M));for(const _ in l)if(_==="_COLOR_0"){const A=l[_];y.instanceColor=new Ph(A.array,A.itemSize,A.normalized)}else _!=="TRANSLATION"&&_!=="ROTATION"&&_!=="SCALE"&&m.geometry.setAttribute(_,l[_]);Rt.prototype.copy.call(y,m),this.parser.assignFinalMaterial(y),f.push(y)}return u.isGroup?(u.clear(),u.add(...f),u):f[0]}))}}const i0="glTF",Do=12,Vp={JSON:1313821514,BIN:5130562};class XT{constructor(e){this.name=xt.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(e,0,Do),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==i0)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const r=this.header.length-Do,s=new DataView(e,Do);let o=0;for(;o<r;){const a=s.getUint32(o,!0);o+=4;const l=s.getUint32(o,!0);if(o+=4,l===Vp.JSON){const c=new Uint8Array(e,Do+o,a);this.content=n.decode(c)}else if(l===Vp.BIN){const c=Do+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class qT{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=xt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){const n=this.json,r=this.dracoLoader,s=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(const u in o){const h=Gh[u]||u.toLowerCase();a[h]=o[u]}for(const u in e.attributes){const h=Gh[u]||u.toLowerCase();if(o[u]!==void 0){const d=n.accessors[e.attributes[u]],f=ks[d.componentType];c[h]=f.name,l[h]=d.normalized===!0}}return t.getDependency("bufferView",s).then(function(u){return new Promise(function(h,d){r.decodeDracoFile(u,function(f){for(const m in f.attributes){const v=f.attributes[m],g=l[m];g!==void 0&&(v.normalized=g)}h(f)},a,c,In,d)})})}}class $T{constructor(){this.name=xt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}}class jT{constructor(){this.name=xt.KHR_MESH_QUANTIZATION}}class r0 extends Sa{constructor(e,t,n,r){super(e,t,n,r)}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,s=e*r*3+r;for(let o=0;o!==r;o++)t[o]=n[s+o];return t}interpolate_(e,t,n,r){const s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,u=r-t,h=(n-t)/u,d=h*h,f=d*h,m=e*c,v=m-c,g=-2*f+3*d,p=f-d,M=1-g,y=p-d+h;for(let _=0;_!==a;_++){const A=o[v+_+a],E=o[v+_+l]*u,w=o[m+_+a],P=o[m+_]*u;s[_]=M*A+y*E+g*w+p*P}return s}}const YT=new Je;class ZT extends r0{interpolate_(e,t,n,r){const s=super.interpolate_(e,t,n,r);return YT.fromArray(s).normalize().toArray(s),s}}const Qn={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},ks={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Hp={9728:cn,9729:Pn,9984:Gm,9985:ml,9986:zo,9987:Ti},Gp={33071:vr,33648:Nl,10497:qs},_u={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Gh={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},pr={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},KT={CUBICSPLINE:void 0,LINEAR:sa,STEP:ra},xu={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function JT(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Tr({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:pi})),i.DefaultMaterial}function Br(i,e,t){for(const n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Si(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function QT(i,e,t){let n=!1,r=!1,s=!1;for(let c=0,u=e.length;c<u;c++){const h=e[c];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(r=!0),h.COLOR_0!==void 0&&(s=!0),n&&r&&s)break}if(!n&&!r&&!s)return Promise.resolve(i);const o=[],a=[],l=[];for(let c=0,u=e.length;c<u;c++){const h=e[c];if(n){const d=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):i.attributes.position;o.push(d)}if(r){const d=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):i.attributes.normal;a.push(d)}if(s){const d=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):i.attributes.color;l.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){const u=c[0],h=c[1],d=c[2];return n&&(i.morphAttributes.position=u),r&&(i.morphAttributes.normal=h),s&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function eE(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){const t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,r=t.length;n<r;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function tE(i){let e;const t=i.extensions&&i.extensions[xt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+yu(t.attributes):e=i.indices+":"+yu(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,r=i.targets.length;n<r;n++)e+=":"+yu(i.targets[n]);return e}function yu(i){let e="";const t=Object.keys(i).sort();for(let n=0,r=t.length;n<r;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Wh(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function nE(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const iE=new Ye;class rE{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new ET,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,r=-1,s=!1,o=-1;if(typeof navigator<"u"){const a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;const l=a.match(/Version\/(\d+)/);r=n&&l?parseInt(l[1],10):-1,s=a.indexOf("Firefox")>-1,o=s?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&r<17||s&&o<98?this.textureLoader=new Lx(this.options.manager):this.textureLoader=new Bx(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Tg(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){const n=this,r=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){const a={scene:o[0][r.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:r.asset,parser:n,userData:{}};return Br(s,a,r),Si(a,r),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(const l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){const e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let r=0,s=t.length;r<s;r++){const o=t[r].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let r=0,s=e.length;r<s;r++){const o=e[r];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;const r=n.clone(),s=(o,a)=>{const l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(const[c,u]of o.children.entries())s(u,a.children[c])};return s(n,r),r.name+="_instance_"+e.uses[t]++,r}_invokeOne(e){const t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){const r=e(t[n]);if(r)return r}return null}_invokeAll(e){const t=Object.values(this.plugins);t.unshift(this);const n=[];for(let r=0;r<t.length;r++){const s=e(t[r]);s&&n.push(s)}return n}getDependency(e,t){const n=e+":"+t;let r=this.cache.get(n);if(!r){switch(e){case"scene":r=this.loadScene(t);break;case"node":r=this._invokeOne(function(s){return s.loadNode&&s.loadNode(t)});break;case"mesh":r=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(t)});break;case"accessor":r=this.loadAccessor(t);break;case"bufferView":r=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(t)});break;case"buffer":r=this.loadBuffer(t);break;case"material":r=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(t)});break;case"texture":r=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(t)});break;case"skin":r=this.loadSkin(t);break;case"animation":r=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(t)});break;case"camera":r=this.loadCamera(t);break;default:if(r=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(e,t)}),!r)throw new Error("Unknown type: "+e);break}this.cache.add(n,r)}return r}getDependencies(e){let t=this.cache.get(e);if(!t){const n=this,r=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(r.map(function(s,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){const t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[xt.KHR_BINARY_GLTF].body);const r=this.options;return new Promise(function(s,o){n.load(Ko.resolveURL(t.uri,r.path),s,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){const t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){const r=t.byteLength||0,s=t.byteOffset||0;return n.slice(s,s+r)})}loadAccessor(e){const t=this,n=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){const o=_u[r.type],a=ks[r.componentType],l=r.normalized===!0,c=new a(r.count*o);return Promise.resolve(new Ct(c,o,l))}const s=[];return r.bufferView!==void 0?s.push(this.getDependency("bufferView",r.bufferView)):s.push(null),r.sparse!==void 0&&(s.push(this.getDependency("bufferView",r.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",r.sparse.values.bufferView))),Promise.all(s).then(function(o){const a=o[0],l=_u[r.type],c=ks[r.componentType],u=c.BYTES_PER_ELEMENT,h=u*l,d=r.byteOffset||0,f=r.bufferView!==void 0?n.bufferViews[r.bufferView].byteStride:void 0,m=r.normalized===!0;let v,g;if(f&&f!==h){const p=Math.floor(d/f),M="InterleavedBuffer:"+r.bufferView+":"+r.componentType+":"+p+":"+r.count;let y=t.cache.get(M);y||(v=new c(a,p*f,r.count*f/u),y=new lg(v,f/u),t.cache.add(M,y)),g=new la(y,l,d%f/u,m)}else a===null?v=new c(r.count*l):v=new c(a,d,r.count*l),g=new Ct(v,l,m);if(r.sparse!==void 0){const p=_u.SCALAR,M=ks[r.sparse.indices.componentType],y=r.sparse.indices.byteOffset||0,_=r.sparse.values.byteOffset||0,A=new M(o[1],y,r.sparse.count*p),E=new c(o[2],_,r.sparse.count*l);a!==null&&(g=new Ct(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let w=0,P=A.length;w<P;w++){const x=A[w];if(g.setX(x,E[w*l]),l>=2&&g.setY(x,E[w*l+1]),l>=3&&g.setZ(x,E[w*l+2]),l>=4&&g.setW(x,E[w*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=m}return g})}loadTexture(e){const t=this.json,n=this.options,s=t.textures[e].source,o=t.images[s];let a=this.textureLoader;if(o.uri){const l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,s,a)}loadTextureImage(e,t,n){const r=this,s=this.json,o=s.textures[e],a=s.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];const c=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=o.name||a.name||"",u.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(u.name=a.uri);const d=(s.samplers||{})[o.sampler]||{};return u.magFilter=Hp[d.magFilter]||Pn,u.minFilter=Hp[d.minFilter]||Ti,u.wrapS=Gp[d.wrapS]||qs,u.wrapT=Gp[d.wrapT]||qs,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==cn&&u.minFilter!==Pn,r.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){const n=this,r=this.json,s=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(h=>h.clone());const o=r.images[e],a=self.URL||self.webkitURL;let l=o.uri||"",c=!1;if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(h){c=!0;const d=new Blob([h],{type:o.mimeType});return l=a.createObjectURL(d),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");const u=Promise.resolve(l).then(function(h){return new Promise(function(d,f){let m=d;t.isImageBitmapLoader===!0&&(m=function(v){const g=new dn(v);g.needsUpdate=!0,d(g)}),t.load(Ko.resolveURL(h,s.path),m,void 0,f)})}).then(function(h){return c===!0&&a.revokeObjectURL(l),Si(h,o),h.userData.mimeType=o.mimeType||nE(o.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),h});return this.sourceCache[e]=u,u}assignTexture(e,t,n,r){const s=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),s.extensions[xt.KHR_TEXTURE_TRANSFORM]){const a=n.extensions!==void 0?n.extensions[xt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){const l=s.associations.get(o);o=s.extensions[xt.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),s.associations.set(o,l)}}return r!==void 0&&(o.colorSpace=r),e[t]=o,o})}assignFinalMaterial(e){const t=e.geometry;let n=e.material;const r=t.attributes.tangent===void 0,s=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){const a="PointsMaterial:"+n.uuid;let l=this.cache.get(a);l||(l=new dg,Gn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){const a="LineBasicMaterial:"+n.uuid;let l=this.cache.get(a);l||(l=new Pr,Gn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(r||s||o){let a="ClonedMaterial:"+n.uuid+":";r&&(a+="derivative-tangents:"),s&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),s&&(l.vertexColors=!0),o&&(l.flatShading=!0),r&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return Tr}loadMaterial(e){const t=this,n=this.json,r=this.extensions,s=n.materials[e];let o;const a={},l=s.extensions||{},c=[];if(l[xt.KHR_MATERIALS_UNLIT]){const h=r[xt.KHR_MATERIALS_UNLIT];o=h.getMaterialType(),c.push(h.extendParams(a,s,t))}else{const h=s.pbrMetallicRoughness||{};if(a.color=new Oe(1,1,1),a.opacity=1,Array.isArray(h.baseColorFactor)){const d=h.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],In),a.opacity=d[3]}h.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",h.baseColorTexture,en)),a.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,a.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",h.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",h.metallicRoughnessTexture))),o=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,a)})))}s.doubleSided===!0&&(a.side=vt);const u=s.alphaMode||xu.OPAQUE;if(u===xu.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,u===xu.MASK&&(a.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&o!==Wt&&(c.push(t.assignTexture(a,"normalMap",s.normalTexture)),a.normalScale=new me(1,1),s.normalTexture.scale!==void 0)){const h=s.normalTexture.scale;a.normalScale.set(h,h)}if(s.occlusionTexture!==void 0&&o!==Wt&&(c.push(t.assignTexture(a,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&o!==Wt){const h=s.emissiveFactor;a.emissive=new Oe().setRGB(h[0],h[1],h[2],In)}return s.emissiveTexture!==void 0&&o!==Wt&&c.push(t.assignTexture(a,"emissiveMap",s.emissiveTexture,en)),Promise.all(c).then(function(){const h=new o(a);return s.name&&(h.name=s.name),Si(h,s),t.associations.set(h,{materials:e}),s.extensions&&Br(r,h,s),h})}createUniqueName(e){const t=Ot.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){const t=this,n=this.extensions,r=this.primitiveCache;function s(a){return n[xt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return Wp(l,a,t)})}const o=[];for(let a=0,l=e.length;a<l;a++){const c=e[a],u=tE(c),h=r[u];if(h)o.push(h.promise);else{let d;c.extensions&&c.extensions[xt.KHR_DRACO_MESH_COMPRESSION]?d=s(c):d=Wp(new gt,c,t),r[u]={primitive:c,promise:d},o.push(d)}}return Promise.all(o)}loadMesh(e){const t=this,n=this.json,r=this.extensions,s=n.meshes[e],o=s.primitives,a=[];for(let l=0,c=o.length;l<c;l++){const u=o[l].material===void 0?JT(this.cache):this.getDependency("material",o[l].material);a.push(u)}return a.push(t.loadGeometries(o)),Promise.all(a).then(function(l){const c=l.slice(0,l.length-1),u=l[l.length-1],h=[];for(let f=0,m=u.length;f<m;f++){const v=u[f],g=o[f];let p;const M=c[f];if(g.mode===Qn.TRIANGLES||g.mode===Qn.TRIANGLE_STRIP||g.mode===Qn.TRIANGLE_FAN||g.mode===void 0)p=s.isSkinnedMesh===!0?new ug(v,M):new De(v,M),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),g.mode===Qn.TRIANGLE_STRIP?p.geometry=Tp(p.geometry,Jm):g.mode===Qn.TRIANGLE_FAN&&(p.geometry=Tp(p.geometry,Ah));else if(g.mode===Qn.LINES)p=new ya(v,M);else if(g.mode===Qn.LINE_STRIP)p=new xa(v,M);else if(g.mode===Qn.LINE_LOOP)p=new F_(v,M);else if(g.mode===Qn.POINTS)p=new B_(v,M);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(p.geometry.morphAttributes).length>0&&eE(p,s),p.name=t.createUniqueName(s.name||"mesh_"+e),Si(p,s),g.extensions&&Br(r,p,g),t.assignFinalMaterial(p),h.push(p)}for(let f=0,m=h.length;f<m;f++)t.associations.set(h[f],{meshes:e,primitives:f});if(h.length===1)return s.extensions&&Br(r,h[0],s),h[0];const d=new Fe;s.extensions&&Br(r,d,s),t.associations.set(d,{meshes:e});for(let f=0,m=h.length;f<m;f++)d.add(h[f]);return d})}loadCamera(e){let t;const n=this.json.cameras[e],r=n[n.type];if(!r){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Cn(bt.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):n.type==="orthographic"&&(t=new dc(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Si(t,n),Promise.resolve(t)}loadSkin(e){const t=this.json.skins[e],n=[];for(let r=0,s=t.joints.length;r<s;r++)n.push(this._loadNodeShallow(t.joints[r]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(r){const s=r.pop(),o=r,a=[],l=[];for(let c=0,u=o.length;c<u;c++){const h=o[c];if(h){a.push(h);const d=new Ye;s!==null&&d.fromArray(s.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new co(a,l)})}loadAnimation(e){const t=this.json,n=this,r=t.animations[e],s=r.name?r.name:"animation_"+e,o=[],a=[],l=[],c=[],u=[];for(let h=0,d=r.channels.length;h<d;h++){const f=r.channels[h],m=r.samplers[f.sampler],v=f.target,g=v.node,p=r.parameters!==void 0?r.parameters[m.input]:m.input,M=r.parameters!==void 0?r.parameters[m.output]:m.output;v.node!==void 0&&(o.push(this.getDependency("node",g)),a.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",M)),c.push(m),u.push(v))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(u)]).then(function(h){const d=h[0],f=h[1],m=h[2],v=h[3],g=h[4],p=[];for(let y=0,_=d.length;y<_;y++){const A=d[y],E=f[y],w=m[y],P=v[y],x=g[y];if(A===void 0)continue;A.updateMatrix&&A.updateMatrix();const S=n._createAnimationTracks(A,E,w,P,x);if(S)for(let R=0;R<S.length;R++)p.push(S[R])}const M=new to(s,void 0,p);return Si(M,r),M})}createNodeMesh(e){const t=this.json,n=this,r=t.nodes[e];return r.mesh===void 0?null:n.getDependency("mesh",r.mesh).then(function(s){const o=n._getNodeRef(n.meshCache,r.mesh,s);return r.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=r.weights.length;l<c;l++)a.morphTargetInfluences[l]=r.weights[l]}),o})}loadNode(e){const t=this.json,n=this,r=t.nodes[e],s=n._loadNodeShallow(e),o=[],a=r.children||[];for(let c=0,u=a.length;c<u;c++)o.push(n.getDependency("node",a[c]));const l=r.skin===void 0?Promise.resolve(null):n.getDependency("skin",r.skin);return Promise.all([s,Promise.all(o),l]).then(function(c){const u=c[0],h=c[1],d=c[2];d!==null&&u.traverse(function(f){f.isSkinnedMesh&&f.bind(d,iE)});for(let f=0,m=h.length;f<m;f++)u.add(h[f]);return u})}_loadNodeShallow(e){const t=this.json,n=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];const s=t.nodes[e],o=s.name?r.createUniqueName(s.name):"",a=[],l=r._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),s.camera!==void 0&&a.push(r.getDependency("camera",s.camera).then(function(c){return r._getNodeRef(r.cameraCache,s.camera,c)})),r._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let u;if(s.isBone===!0?u=new hg:c.length>1?u=new Fe:c.length===1?u=c[0]:u=new Rt,u!==c[0])for(let h=0,d=c.length;h<d;h++)u.add(c[h]);if(s.name&&(u.userData.name=s.name,u.name=o),Si(u,s),s.extensions&&Br(n,u,s),s.matrix!==void 0){const h=new Ye;h.fromArray(s.matrix),u.applyMatrix4(h)}else s.translation!==void 0&&u.position.fromArray(s.translation),s.rotation!==void 0&&u.quaternion.fromArray(s.rotation),s.scale!==void 0&&u.scale.fromArray(s.scale);if(!r.associations.has(u))r.associations.set(u,{});else if(s.mesh!==void 0&&r.meshCache.refs[s.mesh]>1){const h=r.associations.get(u);r.associations.set(u,{...h})}return r.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){const t=this.extensions,n=this.json.scenes[e],r=this,s=new Fe;n.name&&(s.name=r.createUniqueName(n.name)),Si(s,n),n.extensions&&Br(t,s,n);const o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(r.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let u=0,h=l.length;u<h;u++)s.add(l[u]);const c=u=>{const h=new Map;for(const[d,f]of r.associations)(d instanceof Gn||d instanceof dn)&&h.set(d,f);return u.traverse(d=>{const f=r.associations.get(d);f!=null&&h.set(d,f)}),h};return r.associations=c(s),s})}_createAnimationTracks(e,t,n,r,s){const o=[],a=e.name?e.name:e.uuid,l=[];pr[s.path]===pr.weights?e.traverse(function(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}):l.push(a);let c;switch(pr[s.path]){case pr.weights:c=eo;break;case pr.rotation:c=tr;break;case pr.translation:case pr.scale:c=nr;break;default:switch(n.itemSize){case 1:c=eo;break;case 2:case 3:default:c=nr;break}break}const u=r.interpolation!==void 0?KT[r.interpolation]:sa,h=this._getArrayFromAccessor(n);for(let d=0,f=l.length;d<f;d++){const m=new c(l[d]+"."+pr[s.path],t.array,h,u);r.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(m),o.push(m)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){const n=Wh(t.constructor),r=new Float32Array(t.length);for(let s=0,o=t.length;s<o;s++)r[s]=t[s]*n;t=r}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){const r=this instanceof tr?ZT:r0;return new r(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function sE(i,e,t){const n=e.attributes,r=new Ii;if(n.POSITION!==void 0){const a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(r.set(new C(l[0],l[1],l[2]),new C(c[0],c[1],c[2])),a.normalized){const u=Wh(ks[a.componentType]);r.min.multiplyScalar(u),r.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const s=e.targets;if(s!==void 0){const a=new C,l=new C;for(let c=0,u=s.length;c<u;c++){const h=s[c];if(h.POSITION!==void 0){const d=t.json.accessors[h.POSITION],f=d.min,m=d.max;if(f!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(m[2]))),d.normalized){const v=Wh(ks[d.componentType]);l.multiplyScalar(v)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}r.expandByVector(a)}i.boundingBox=r;const o=new Li;r.getCenter(o.center),o.radius=r.min.distanceTo(r.max)/2,i.boundingSphere=o}function Wp(i,e,t){const n=e.attributes,r=[];function s(o,a){return t.getDependency("accessor",o).then(function(l){i.setAttribute(a,l)})}for(const o in n){const a=Gh[o]||o.toLowerCase();a in i.attributes||r.push(s(n[o],a))}if(e.indices!==void 0&&!i.index){const o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});r.push(o)}return wt.workingColorSpace!==In&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${wt.workingColorSpace}" not supported.`),Si(i,e),sE(i,e,t),Promise.all(r).then(function(){return e.targets!==void 0?QT(i,e.targets,t):i})}/*!
 * @pixiv/three-vrm v3.4.0
 * VRM file loader for three.js.
 *
 * Copyright (c) 2019-2025 pixiv Inc.
 * @pixiv/three-vrm is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 */var cl=(i,e,t)=>new Promise((n,r)=>{var s=l=>{try{a(t.next(l))}catch(c){r(c)}},o=l=>{try{a(t.throw(l))}catch(c){r(c)}},a=l=>l.done?n(l.value):Promise.resolve(l.value).then(s,o);a((t=t.apply(i,e)).next())}),Lt=(i,e,t)=>new Promise((n,r)=>{var s=l=>{try{a(t.next(l))}catch(c){r(c)}},o=l=>{try{a(t.throw(l))}catch(c){r(c)}},a=l=>l.done?n(l.value):Promise.resolve(l.value).then(s,o);a((t=t.apply(i,e)).next())}),Xp=class extends Rt{constructor(i){super(),this.weight=0,this.isBinary=!1,this.overrideBlink="none",this.overrideLookAt="none",this.overrideMouth="none",this._binds=[],this.name=`VRMExpression_${i}`,this.expressionName=i,this.type="VRMExpression",this.visible=!1}get binds(){return this._binds}get overrideBlinkAmount(){return this.overrideBlink==="block"?0<this.outputWeight?1:0:this.overrideBlink==="blend"?this.outputWeight:0}get overrideLookAtAmount(){return this.overrideLookAt==="block"?0<this.outputWeight?1:0:this.overrideLookAt==="blend"?this.outputWeight:0}get overrideMouthAmount(){return this.overrideMouth==="block"?0<this.outputWeight?1:0:this.overrideMouth==="blend"?this.outputWeight:0}get outputWeight(){return this.isBinary?this.weight>.5?1:0:this.weight}addBind(i){this._binds.push(i)}deleteBind(i){const e=this._binds.indexOf(i);e>=0&&this._binds.splice(e,1)}applyWeight(i){var e;let t=this.outputWeight;t*=(e=i?.multiplier)!=null?e:1,this.isBinary&&t<1&&(t=0),this._binds.forEach(n=>n.applyWeight(t))}clearAppliedWeight(){this._binds.forEach(i=>i.clearAppliedWeight())}};function s0(i,e,t){var n,r;const s=i.parser.json,o=(n=s.nodes)==null?void 0:n[e];if(o==null)return console.warn(`extractPrimitivesInternal: Attempt to use nodes[${e}] of glTF but the node doesn't exist`),null;const a=o.mesh;if(a==null)return null;const l=(r=s.meshes)==null?void 0:r[a];if(l==null)return console.warn(`extractPrimitivesInternal: Attempt to use meshes[${a}] of glTF but the mesh doesn't exist`),null;const c=l.primitives.length,u=[];return t.traverse(h=>{u.length<c&&h.isMesh&&u.push(h)}),u}function qp(i,e){return Lt(this,null,function*(){const t=yield i.parser.getDependency("node",e);return s0(i,e,t)})}function $p(i){return Lt(this,null,function*(){const e=yield i.parser.getDependencies("node"),t=new Map;return e.forEach((n,r)=>{const s=s0(i,r,n);s!=null&&t.set(r,s)}),t})}var Xh={Aa:"aa",Ih:"ih",Ou:"ou",Ee:"ee",Oh:"oh",Blink:"blink",Happy:"happy",Angry:"angry",Sad:"sad",Relaxed:"relaxed",LookUp:"lookUp",Surprised:"surprised",LookDown:"lookDown",LookLeft:"lookLeft",LookRight:"lookRight",BlinkLeft:"blinkLeft",BlinkRight:"blinkRight",Neutral:"neutral"};function o0(i){return Math.max(Math.min(i,1),0)}var jp=class a0{constructor(){this.blinkExpressionNames=["blink","blinkLeft","blinkRight"],this.lookAtExpressionNames=["lookLeft","lookRight","lookUp","lookDown"],this.mouthExpressionNames=["aa","ee","ih","oh","ou"],this._expressions=[],this._expressionMap={}}get expressions(){return this._expressions.concat()}get expressionMap(){return Object.assign({},this._expressionMap)}get presetExpressionMap(){const e={},t=new Set(Object.values(Xh));return Object.entries(this._expressionMap).forEach(([n,r])=>{t.has(n)&&(e[n]=r)}),e}get customExpressionMap(){const e={},t=new Set(Object.values(Xh));return Object.entries(this._expressionMap).forEach(([n,r])=>{t.has(n)||(e[n]=r)}),e}copy(e){return this._expressions.concat().forEach(n=>{this.unregisterExpression(n)}),e._expressions.forEach(n=>{this.registerExpression(n)}),this.blinkExpressionNames=e.blinkExpressionNames.concat(),this.lookAtExpressionNames=e.lookAtExpressionNames.concat(),this.mouthExpressionNames=e.mouthExpressionNames.concat(),this}clone(){return new a0().copy(this)}getExpression(e){var t;return(t=this._expressionMap[e])!=null?t:null}registerExpression(e){this._expressions.push(e),this._expressionMap[e.expressionName]=e}unregisterExpression(e){const t=this._expressions.indexOf(e);t===-1&&console.warn("VRMExpressionManager: The specified expressions is not registered"),this._expressions.splice(t,1),delete this._expressionMap[e.expressionName]}getValue(e){var t;const n=this.getExpression(e);return(t=n?.weight)!=null?t:null}setValue(e,t){const n=this.getExpression(e);n&&(n.weight=o0(t))}resetValues(){this._expressions.forEach(e=>{e.weight=0})}getExpressionTrackName(e){const t=this.getExpression(e);return t?`${t.name}.weight`:null}update(){const e=this._calculateWeightMultipliers();this._expressions.forEach(t=>{t.clearAppliedWeight()}),this._expressions.forEach(t=>{let n=1;const r=t.expressionName;this.blinkExpressionNames.indexOf(r)!==-1&&(n*=e.blink),this.lookAtExpressionNames.indexOf(r)!==-1&&(n*=e.lookAt),this.mouthExpressionNames.indexOf(r)!==-1&&(n*=e.mouth),t.applyWeight({multiplier:n})})}_calculateWeightMultipliers(){let e=1,t=1,n=1;return this._expressions.forEach(r=>{e-=r.overrideBlinkAmount,t-=r.overrideLookAtAmount,n-=r.overrideMouthAmount}),e=Math.max(0,e),t=Math.max(0,t),n=Math.max(0,n),{blink:e,lookAt:t,mouth:n}}},No={Color:"color",EmissionColor:"emissionColor",ShadeColor:"shadeColor",RimColor:"rimColor",OutlineColor:"outlineColor"},oE={_Color:No.Color,_EmissionColor:No.EmissionColor,_ShadeColor:No.ShadeColor,_RimColor:No.RimColor,_OutlineColor:No.OutlineColor},aE=new Oe,l0=class c0{constructor({material:e,type:t,targetValue:n,targetAlpha:r}){this.material=e,this.type=t,this.targetValue=n,this.targetAlpha=r??1;const s=this._initColorBindState(),o=this._initAlphaBindState();this._state={color:s,alpha:o}}applyWeight(e){const{color:t,alpha:n}=this._state;if(t!=null){const{propertyName:r,deltaValue:s}=t,o=this.material[r];o?.add(aE.copy(s).multiplyScalar(e))}if(n!=null){const{propertyName:r,deltaValue:s}=n;this.material[r]!=null&&(this.material[r]+=s*e)}}clearAppliedWeight(){const{color:e,alpha:t}=this._state;if(e!=null){const{propertyName:n,initialValue:r}=e,s=this.material[n];s?.copy(r)}if(t!=null){const{propertyName:n,initialValue:r}=t;this.material[n]!=null&&(this.material[n]=r)}}_initColorBindState(){var e,t,n;const{material:r,type:s,targetValue:o}=this,a=this._getPropertyNameMap(),l=(t=(e=a?.[s])==null?void 0:e[0])!=null?t:null;if(l==null)return console.warn(`Tried to add a material color bind to the material ${(n=r.name)!=null?n:"(no name)"}, the type ${s} but the material or the type is not supported.`),null;const u=r[l].clone(),h=new Oe(o.r-u.r,o.g-u.g,o.b-u.b);return{propertyName:l,initialValue:u,deltaValue:h}}_initAlphaBindState(){var e,t,n;const{material:r,type:s,targetAlpha:o}=this,a=this._getPropertyNameMap(),l=(t=(e=a?.[s])==null?void 0:e[1])!=null?t:null;if(l==null&&o!==1)return console.warn(`Tried to add a material alpha bind to the material ${(n=r.name)!=null?n:"(no name)"}, the type ${s} but the material or the type does not support alpha.`),null;if(l==null)return null;const c=r[l],u=o-c;return{propertyName:l,initialValue:c,deltaValue:u}}_getPropertyNameMap(){var e,t;return(t=(e=Object.entries(c0._propertyNameMapMap).find(([n])=>this.material[n]===!0))==null?void 0:e[1])!=null?t:null}};l0._propertyNameMapMap={isMeshStandardMaterial:{color:["color","opacity"],emissionColor:["emissive",null]},isMeshBasicMaterial:{color:["color","opacity"]},isMToonMaterial:{color:["color","opacity"],emissionColor:["emissive",null],outlineColor:["outlineColorFactor",null],matcapColor:["matcapFactor",null],rimColor:["parametricRimColorFactor",null],shadeColor:["shadeColorFactor",null]}};var Yp=l0,Jl=class{constructor({primitives:i,index:e,weight:t}){this.primitives=i,this.index=e,this.weight=t}applyWeight(i){this.primitives.forEach(e=>{var t;((t=e.morphTargetInfluences)==null?void 0:t[this.index])!=null&&(e.morphTargetInfluences[this.index]+=this.weight*i)})}clearAppliedWeight(){this.primitives.forEach(i=>{var e;((e=i.morphTargetInfluences)==null?void 0:e[this.index])!=null&&(i.morphTargetInfluences[this.index]=0)})}},Zp=new me,u0=class h0{constructor({material:e,scale:t,offset:n}){var r,s;this.material=e,this.scale=t,this.offset=n;const o=(r=Object.entries(h0._propertyNamesMap).find(([a])=>e[a]===!0))==null?void 0:r[1];o==null?(console.warn(`Tried to add a texture transform bind to the material ${(s=e.name)!=null?s:"(no name)"} but the material is not supported.`),this._properties=[]):(this._properties=[],o.forEach(a=>{var l;const c=(l=e[a])==null?void 0:l.clone();if(!c)return null;e[a]=c;const u=c.offset.clone(),h=c.repeat.clone(),d=n.clone().sub(u),f=t.clone().sub(h);this._properties.push({name:a,initialOffset:u,deltaOffset:d,initialScale:h,deltaScale:f})}))}applyWeight(e){this._properties.forEach(t=>{const n=this.material[t.name];n!==void 0&&(n.offset.add(Zp.copy(t.deltaOffset).multiplyScalar(e)),n.repeat.add(Zp.copy(t.deltaScale).multiplyScalar(e)))})}clearAppliedWeight(){this._properties.forEach(e=>{const t=this.material[e.name];t!==void 0&&(t.offset.copy(e.initialOffset),t.repeat.copy(e.initialScale))})}};u0._propertyNamesMap={isMeshStandardMaterial:["map","emissiveMap","bumpMap","normalMap","displacementMap","roughnessMap","metalnessMap","alphaMap"],isMeshBasicMaterial:["map","specularMap","alphaMap"],isMToonMaterial:["map","normalMap","emissiveMap","shadeMultiplyTexture","rimMultiplyTexture","outlineWidthMultiplyTexture","uvAnimationMaskTexture"]};var Kp=u0,lE=new Set(["1.0","1.0-beta"]),d0=class f0{get name(){return"VRMExpressionLoaderPlugin"}constructor(e){this.parser=e}afterRoot(e){return Lt(this,null,function*(){e.userData.vrmExpressionManager=yield this._import(e)})}_import(e){return Lt(this,null,function*(){const t=yield this._v1Import(e);if(t)return t;const n=yield this._v0Import(e);return n||null})}_v1Import(e){return Lt(this,null,function*(){var t,n;const r=this.parser.json;if(!(((t=r.extensionsUsed)==null?void 0:t.indexOf("VRMC_vrm"))!==-1))return null;const o=(n=r.extensions)==null?void 0:n.VRMC_vrm;if(!o)return null;const a=o.specVersion;if(!lE.has(a))return console.warn(`VRMExpressionLoaderPlugin: Unknown VRMC_vrm specVersion "${a}"`),null;const l=o.expressions;if(!l)return null;const c=new Set(Object.values(Xh)),u=new Map;l.preset!=null&&Object.entries(l.preset).forEach(([d,f])=>{if(f!=null){if(!c.has(d)){console.warn(`VRMExpressionLoaderPlugin: Unknown preset name "${d}" detected. Ignoring the expression`);return}u.set(d,f)}}),l.custom!=null&&Object.entries(l.custom).forEach(([d,f])=>{if(c.has(d)){console.warn(`VRMExpressionLoaderPlugin: Custom expression cannot have preset name "${d}". Ignoring the expression`);return}u.set(d,f)});const h=new jp;return yield Promise.all(Array.from(u.entries()).map(d=>Lt(this,[d],function*([f,m]){var v,g,p,M,y,_,A;const E=new Xp(f);if(e.scene.add(E),E.isBinary=(v=m.isBinary)!=null?v:!1,E.overrideBlink=(g=m.overrideBlink)!=null?g:"none",E.overrideLookAt=(p=m.overrideLookAt)!=null?p:"none",E.overrideMouth=(M=m.overrideMouth)!=null?M:"none",(y=m.morphTargetBinds)==null||y.forEach(w=>Lt(this,null,function*(){var P;if(w.node===void 0||w.index===void 0)return;const x=yield qp(e,w.node),S=w.index;if(!x.every(R=>Array.isArray(R.morphTargetInfluences)&&S<R.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${m.name} attempts to index morph #${S} but not found.`);return}E.addBind(new Jl({primitives:x,index:S,weight:(P=w.weight)!=null?P:1}))})),m.materialColorBinds||m.textureTransformBinds){const w=[];e.scene.traverse(P=>{const x=P.material;x&&(Array.isArray(x)?w.push(...x):w.push(x))}),(_=m.materialColorBinds)==null||_.forEach(P=>Lt(this,null,function*(){w.filter(S=>{var R;const N=(R=this.parser.associations.get(S))==null?void 0:R.materials;return P.material===N}).forEach(S=>{E.addBind(new Yp({material:S,type:P.type,targetValue:new Oe().fromArray(P.targetValue),targetAlpha:P.targetValue[3]}))})})),(A=m.textureTransformBinds)==null||A.forEach(P=>Lt(this,null,function*(){w.filter(S=>{var R;const N=(R=this.parser.associations.get(S))==null?void 0:R.materials;return P.material===N}).forEach(S=>{var R,N;E.addBind(new Kp({material:S,offset:new me().fromArray((R=P.offset)!=null?R:[0,0]),scale:new me().fromArray((N=P.scale)!=null?N:[1,1])}))})}))}h.registerExpression(E)}))),h})}_v0Import(e){return Lt(this,null,function*(){var t;const n=this.parser.json,r=(t=n.extensions)==null?void 0:t.VRM;if(!r)return null;const s=r.blendShapeMaster;if(!s)return null;const o=new jp,a=s.blendShapeGroups;if(!a)return o;const l=new Set;return yield Promise.all(a.map(c=>Lt(this,null,function*(){var u;const h=c.presetName,d=h!=null&&f0.v0v1PresetNameMap[h]||null,f=d??c.name;if(f==null){console.warn("VRMExpressionLoaderPlugin: One of custom expressions has no name. Ignoring the expression");return}if(l.has(f)){console.warn(`VRMExpressionLoaderPlugin: An expression preset ${h} has duplicated entries. Ignoring the expression`);return}l.add(f);const m=new Xp(f);e.scene.add(m),m.isBinary=(u=c.isBinary)!=null?u:!1,c.binds&&c.binds.forEach(g=>Lt(this,null,function*(){var p;if(g.mesh===void 0||g.index===void 0)return;const M=[];(p=n.nodes)==null||p.forEach((_,A)=>{_.mesh===g.mesh&&M.push(A)});const y=g.index;yield Promise.all(M.map(_=>Lt(this,null,function*(){var A;const E=yield qp(e,_);if(!E.every(w=>Array.isArray(w.morphTargetInfluences)&&y<w.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${c.name} attempts to index ${y}th morph but not found.`);return}m.addBind(new Jl({primitives:E,index:y,weight:.01*((A=g.weight)!=null?A:100)}))})))}));const v=c.materialValues;v&&v.length!==0&&v.forEach(g=>{if(g.materialName===void 0||g.propertyName===void 0||g.targetValue===void 0)return;const p=[];e.scene.traverse(y=>{if(y.material){const _=y.material;Array.isArray(_)?p.push(..._.filter(A=>(A.name===g.materialName||A.name===g.materialName+" (Outline)")&&p.indexOf(A)===-1)):_.name===g.materialName&&p.indexOf(_)===-1&&p.push(_)}});const M=g.propertyName;p.forEach(y=>{if(M==="_MainTex_ST"){const A=new me(g.targetValue[0],g.targetValue[1]),E=new me(g.targetValue[2],g.targetValue[3]);E.y=1-E.y-A.y,m.addBind(new Kp({material:y,scale:A,offset:E}));return}const _=oE[M];if(_){m.addBind(new Yp({material:y,type:_,targetValue:new Oe().fromArray(g.targetValue),targetAlpha:g.targetValue[3]}));return}console.warn(M+" is not supported")})}),o.registerExpression(m)}))),o})}};d0.v0v1PresetNameMap={a:"aa",e:"ee",i:"ih",o:"oh",u:"ou",blink:"blink",joy:"happy",angry:"angry",sorrow:"sad",fun:"relaxed",lookup:"lookUp",lookdown:"lookDown",lookleft:"lookLeft",lookright:"lookRight",blink_l:"blinkLeft",blink_r:"blinkRight",neutral:"neutral"};var cE=d0,Bd=class Ps{constructor(e,t){this._firstPersonOnlyLayer=Ps.DEFAULT_FIRSTPERSON_ONLY_LAYER,this._thirdPersonOnlyLayer=Ps.DEFAULT_THIRDPERSON_ONLY_LAYER,this._initializedLayers=!1,this.humanoid=e,this.meshAnnotations=t}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMFirstPerson: humanoid must be same in order to copy");return this.meshAnnotations=e.meshAnnotations.map(t=>({meshes:t.meshes.concat(),type:t.type})),this}clone(){return new Ps(this.humanoid,this.meshAnnotations).copy(this)}get firstPersonOnlyLayer(){return this._firstPersonOnlyLayer}get thirdPersonOnlyLayer(){return this._thirdPersonOnlyLayer}setup({firstPersonOnlyLayer:e=Ps.DEFAULT_FIRSTPERSON_ONLY_LAYER,thirdPersonOnlyLayer:t=Ps.DEFAULT_THIRDPERSON_ONLY_LAYER}={}){this._initializedLayers||(this._firstPersonOnlyLayer=e,this._thirdPersonOnlyLayer=t,this.meshAnnotations.forEach(n=>{n.meshes.forEach(r=>{n.type==="firstPersonOnly"?(r.layers.set(this._firstPersonOnlyLayer),r.traverse(s=>s.layers.set(this._firstPersonOnlyLayer))):n.type==="thirdPersonOnly"?(r.layers.set(this._thirdPersonOnlyLayer),r.traverse(s=>s.layers.set(this._thirdPersonOnlyLayer))):n.type==="auto"&&this._createHeadlessModel(r)})}),this._initializedLayers=!0)}_excludeTriangles(e,t,n,r){let s=0;if(t!=null&&t.length>0)for(let o=0;o<e.length;o+=3){const a=e[o],l=e[o+1],c=e[o+2],u=t[a],h=n[a];if(u[0]>0&&r.includes(h[0])||u[1]>0&&r.includes(h[1])||u[2]>0&&r.includes(h[2])||u[3]>0&&r.includes(h[3]))continue;const d=t[l],f=n[l];if(d[0]>0&&r.includes(f[0])||d[1]>0&&r.includes(f[1])||d[2]>0&&r.includes(f[2])||d[3]>0&&r.includes(f[3]))continue;const m=t[c],v=n[c];m[0]>0&&r.includes(v[0])||m[1]>0&&r.includes(v[1])||m[2]>0&&r.includes(v[2])||m[3]>0&&r.includes(v[3])||(e[s++]=a,e[s++]=l,e[s++]=c)}return s}_createErasedMesh(e,t){const n=new ug(e.geometry.clone(),e.material);n.name=`${e.name}(erase)`,n.frustumCulled=e.frustumCulled,n.layers.set(this._firstPersonOnlyLayer);const r=n.geometry,s=r.getAttribute("skinIndex"),o=s instanceof Xf?[]:s.array,a=[];for(let v=0;v<o.length;v+=4)a.push([o[v],o[v+1],o[v+2],o[v+3]]);const l=r.getAttribute("skinWeight"),c=l instanceof Xf?[]:l.array,u=[];for(let v=0;v<c.length;v+=4)u.push([c[v],c[v+1],c[v+2],c[v+3]]);const h=r.getIndex();if(!h)throw new Error("The geometry doesn't have an index buffer");const d=Array.from(h.array),f=this._excludeTriangles(d,u,a,t),m=[];for(let v=0;v<f;v++)m[v]=d[v];return r.setIndex(m),e.onBeforeRender&&(n.onBeforeRender=e.onBeforeRender),n.bind(new co(e.skeleton.bones,e.skeleton.boneInverses),new Ye),n}_createHeadlessModelForSkinnedMesh(e,t){const n=[];if(t.skeleton.bones.forEach((s,o)=>{this._isEraseTarget(s)&&n.push(o)}),!n.length){t.layers.enable(this._thirdPersonOnlyLayer),t.layers.enable(this._firstPersonOnlyLayer);return}t.layers.set(this._thirdPersonOnlyLayer);const r=this._createErasedMesh(t,n);e.add(r)}_createHeadlessModel(e){if(e.type==="Group")if(e.layers.set(this._thirdPersonOnlyLayer),this._isEraseTarget(e))e.traverse(t=>t.layers.set(this._thirdPersonOnlyLayer));else{const t=new Fe;t.name=`_headless_${e.name}`,t.layers.set(this._firstPersonOnlyLayer),e.parent.add(t),e.children.filter(n=>n.type==="SkinnedMesh").forEach(n=>{const r=n;this._createHeadlessModelForSkinnedMesh(t,r)})}else if(e.type==="SkinnedMesh"){const t=e;this._createHeadlessModelForSkinnedMesh(e.parent,t)}else this._isEraseTarget(e)&&(e.layers.set(this._thirdPersonOnlyLayer),e.traverse(t=>t.layers.set(this._thirdPersonOnlyLayer)))}_isEraseTarget(e){return e===this.humanoid.getRawBoneNode("head")?!0:e.parent?this._isEraseTarget(e.parent):!1}};Bd.DEFAULT_FIRSTPERSON_ONLY_LAYER=9;Bd.DEFAULT_THIRDPERSON_ONLY_LAYER=10;var Jp=Bd,uE=new Set(["1.0","1.0-beta"]),hE=class{get name(){return"VRMFirstPersonLoaderPlugin"}constructor(i){this.parser=i}afterRoot(i){return Lt(this,null,function*(){const e=i.userData.vrmHumanoid;if(e!==null){if(e===void 0)throw new Error("VRMFirstPersonLoaderPlugin: vrmHumanoid is undefined. VRMHumanoidLoaderPlugin have to be used first");i.userData.vrmFirstPerson=yield this._import(i,e)}})}_import(i,e){return Lt(this,null,function*(){if(e==null)return null;const t=yield this._v1Import(i,e);if(t)return t;const n=yield this._v0Import(i,e);return n||null})}_v1Import(i,e){return Lt(this,null,function*(){var t,n;const r=this.parser.json;if(!(((t=r.extensionsUsed)==null?void 0:t.indexOf("VRMC_vrm"))!==-1))return null;const o=(n=r.extensions)==null?void 0:n.VRMC_vrm;if(!o)return null;const a=o.specVersion;if(!uE.has(a))return console.warn(`VRMFirstPersonLoaderPlugin: Unknown VRMC_vrm specVersion "${a}"`),null;const l=o.firstPerson,c=[],u=yield $p(i);return Array.from(u.entries()).forEach(([h,d])=>{var f,m;const v=(f=l?.meshAnnotations)==null?void 0:f.find(g=>g.node===h);c.push({meshes:d,type:(m=v?.type)!=null?m:"auto"})}),new Jp(e,c)})}_v0Import(i,e){return Lt(this,null,function*(){var t;const n=this.parser.json,r=(t=n.extensions)==null?void 0:t.VRM;if(!r)return null;const s=r.firstPerson;if(!s)return null;const o=[],a=yield $p(i);return Array.from(a.entries()).forEach(([l,c])=>{const u=n.nodes[l],h=s.meshAnnotations?s.meshAnnotations.find(d=>d.mesh===u.mesh):void 0;o.push({meshes:c,type:this._convertV0FlagToV1Type(h?.firstPersonFlag)})}),new Jp(e,o)})}_convertV0FlagToV1Type(i){return i==="FirstPersonOnly"?"firstPersonOnly":i==="ThirdPersonOnly"?"thirdPersonOnly":i==="Both"?"both":"auto"}},Qp=new C,em=new C,dE=new Je,tm=class extends Fe{constructor(i){super(),this.vrmHumanoid=i,this._boneAxesMap=new Map,Object.values(i.humanBones).forEach(e=>{const t=new Qx(1);t.matrixAutoUpdate=!1,t.material.depthTest=!1,t.material.depthWrite=!1,this.add(t),this._boneAxesMap.set(e,t)})}dispose(){Array.from(this._boneAxesMap.values()).forEach(i=>{i.geometry.dispose(),i.material.dispose()})}updateMatrixWorld(i){Array.from(this._boneAxesMap.entries()).forEach(([e,t])=>{e.node.updateWorldMatrix(!0,!1),e.node.matrixWorld.decompose(Qp,dE,em);const n=Qp.set(.1,.1,.1).divide(em);t.matrix.copy(e.node.matrixWorld).scale(n)}),super.updateMatrixWorld(i)}},Mu=["hips","spine","chest","upperChest","neck","head","leftEye","rightEye","jaw","leftUpperLeg","leftLowerLeg","leftFoot","leftToes","rightUpperLeg","rightLowerLeg","rightFoot","rightToes","leftShoulder","leftUpperArm","leftLowerArm","leftHand","rightShoulder","rightUpperArm","rightLowerArm","rightHand","leftThumbMetacarpal","leftThumbProximal","leftThumbDistal","leftIndexProximal","leftIndexIntermediate","leftIndexDistal","leftMiddleProximal","leftMiddleIntermediate","leftMiddleDistal","leftRingProximal","leftRingIntermediate","leftRingDistal","leftLittleProximal","leftLittleIntermediate","leftLittleDistal","rightThumbMetacarpal","rightThumbProximal","rightThumbDistal","rightIndexProximal","rightIndexIntermediate","rightIndexDistal","rightMiddleProximal","rightMiddleIntermediate","rightMiddleDistal","rightRingProximal","rightRingIntermediate","rightRingDistal","rightLittleProximal","rightLittleIntermediate","rightLittleDistal"],fE={hips:null,spine:"hips",chest:"spine",upperChest:"chest",neck:"upperChest",head:"neck",leftEye:"head",rightEye:"head",jaw:"head",leftUpperLeg:"hips",leftLowerLeg:"leftUpperLeg",leftFoot:"leftLowerLeg",leftToes:"leftFoot",rightUpperLeg:"hips",rightLowerLeg:"rightUpperLeg",rightFoot:"rightLowerLeg",rightToes:"rightFoot",leftShoulder:"upperChest",leftUpperArm:"leftShoulder",leftLowerArm:"leftUpperArm",leftHand:"leftLowerArm",rightShoulder:"upperChest",rightUpperArm:"rightShoulder",rightLowerArm:"rightUpperArm",rightHand:"rightLowerArm",leftThumbMetacarpal:"leftHand",leftThumbProximal:"leftThumbMetacarpal",leftThumbDistal:"leftThumbProximal",leftIndexProximal:"leftHand",leftIndexIntermediate:"leftIndexProximal",leftIndexDistal:"leftIndexIntermediate",leftMiddleProximal:"leftHand",leftMiddleIntermediate:"leftMiddleProximal",leftMiddleDistal:"leftMiddleIntermediate",leftRingProximal:"leftHand",leftRingIntermediate:"leftRingProximal",leftRingDistal:"leftRingIntermediate",leftLittleProximal:"leftHand",leftLittleIntermediate:"leftLittleProximal",leftLittleDistal:"leftLittleIntermediate",rightThumbMetacarpal:"rightHand",rightThumbProximal:"rightThumbMetacarpal",rightThumbDistal:"rightThumbProximal",rightIndexProximal:"rightHand",rightIndexIntermediate:"rightIndexProximal",rightIndexDistal:"rightIndexIntermediate",rightMiddleProximal:"rightHand",rightMiddleIntermediate:"rightMiddleProximal",rightMiddleDistal:"rightMiddleIntermediate",rightRingProximal:"rightHand",rightRingIntermediate:"rightRingProximal",rightRingDistal:"rightRingIntermediate",rightLittleProximal:"rightHand",rightLittleIntermediate:"rightLittleProximal",rightLittleDistal:"rightLittleIntermediate"};function p0(i){return i.invert?i.invert():i.inverse(),i}var kr=new C,zr=new Je,qh=class{constructor(i){this.humanBones=i,this.restPose=this.getAbsolutePose()}getAbsolutePose(){const i={};return Object.keys(this.humanBones).forEach(e=>{const t=e,n=this.getBoneNode(t);n&&(kr.copy(n.position),zr.copy(n.quaternion),i[t]={position:kr.toArray(),rotation:zr.toArray()})}),i}getPose(){const i={};return Object.keys(this.humanBones).forEach(e=>{const t=e,n=this.getBoneNode(t);if(!n)return;kr.set(0,0,0),zr.identity();const r=this.restPose[t];r?.position&&kr.fromArray(r.position).negate(),r?.rotation&&p0(zr.fromArray(r.rotation)),kr.add(n.position),zr.premultiply(n.quaternion),i[t]={position:kr.toArray(),rotation:zr.toArray()}}),i}setPose(i){Object.entries(i).forEach(([e,t])=>{const n=e,r=this.getBoneNode(n);if(!r)return;const s=this.restPose[n];s&&(t?.position&&(r.position.fromArray(t.position),s.position&&r.position.add(kr.fromArray(s.position))),t?.rotation&&(r.quaternion.fromArray(t.rotation),s.rotation&&r.quaternion.multiply(zr.fromArray(s.rotation))))})}resetPose(){Object.entries(this.restPose).forEach(([i,e])=>{const t=this.getBoneNode(i);t&&(e?.position&&t.position.fromArray(e.position),e?.rotation&&t.quaternion.fromArray(e.rotation))})}getBone(i){var e;return(e=this.humanBones[i])!=null?e:void 0}getBoneNode(i){var e,t;return(t=(e=this.humanBones[i])==null?void 0:e.node)!=null?t:null}},Su=new C,pE=new Je,mE=new C,nm=class m0 extends qh{static _setupTransforms(e){const t=new Rt;t.name="VRMHumanoidRig";const n={},r={},s={};Mu.forEach(a=>{var l;const c=e.getBoneNode(a);if(c){const u=new C,h=new Je;c.updateWorldMatrix(!0,!1),c.matrixWorld.decompose(u,h,Su),n[a]=u,r[a]=c.quaternion.clone();const d=new Je;(l=c.parent)==null||l.matrixWorld.decompose(Su,d,Su),s[a]=d}});const o={};return Mu.forEach(a=>{var l;const c=e.getBoneNode(a);if(c){const u=n[a];let h=a,d;for(;d==null&&(h=fE[h],h!=null);)d=n[h];const f=new Rt;f.name="Normalized_"+c.name,(h?(l=o[h])==null?void 0:l.node:t).add(f),f.position.copy(u),d&&f.position.sub(d),o[a]={node:f}}}),{rigBones:o,root:t,parentWorldRotations:s,boneRotations:r}}constructor(e){const{rigBones:t,root:n,parentWorldRotations:r,boneRotations:s}=m0._setupTransforms(e);super(t),this.original=e,this.root=n,this._parentWorldRotations=r,this._boneRotations=s}update(){Mu.forEach(e=>{const t=this.original.getBoneNode(e);if(t!=null){const n=this.getBoneNode(e),r=this._parentWorldRotations[e],s=pE.copy(r).invert(),o=this._boneRotations[e];if(t.quaternion.copy(n.quaternion).multiply(r).premultiply(s).multiply(o),e==="hips"){const a=n.getWorldPosition(mE);t.parent.updateWorldMatrix(!0,!1);const l=t.parent.matrixWorld,c=a.applyMatrix4(l.invert());t.position.copy(c)}}})}},im=class g0{get restPose(){return console.warn("VRMHumanoid: restPose is deprecated. Use either rawRestPose or normalizedRestPose instead."),this.rawRestPose}get rawRestPose(){return this._rawHumanBones.restPose}get normalizedRestPose(){return this._normalizedHumanBones.restPose}get humanBones(){return this._rawHumanBones.humanBones}get rawHumanBones(){return this._rawHumanBones.humanBones}get normalizedHumanBones(){return this._normalizedHumanBones.humanBones}get normalizedHumanBonesRoot(){return this._normalizedHumanBones.root}constructor(e,t){var n;this.autoUpdateHumanBones=(n=t?.autoUpdateHumanBones)!=null?n:!0,this._rawHumanBones=new qh(e),this._normalizedHumanBones=new nm(this._rawHumanBones)}copy(e){return this.autoUpdateHumanBones=e.autoUpdateHumanBones,this._rawHumanBones=new qh(e.humanBones),this._normalizedHumanBones=new nm(this._rawHumanBones),this}clone(){return new g0(this.humanBones,{autoUpdateHumanBones:this.autoUpdateHumanBones}).copy(this)}getAbsolutePose(){return console.warn("VRMHumanoid: getAbsolutePose() is deprecated. Use either getRawAbsolutePose() or getNormalizedAbsolutePose() instead."),this.getRawAbsolutePose()}getRawAbsolutePose(){return this._rawHumanBones.getAbsolutePose()}getNormalizedAbsolutePose(){return this._normalizedHumanBones.getAbsolutePose()}getPose(){return console.warn("VRMHumanoid: getPose() is deprecated. Use either getRawPose() or getNormalizedPose() instead."),this.getRawPose()}getRawPose(){return this._rawHumanBones.getPose()}getNormalizedPose(){return this._normalizedHumanBones.getPose()}setPose(e){return console.warn("VRMHumanoid: setPose() is deprecated. Use either setRawPose() or setNormalizedPose() instead."),this.setRawPose(e)}setRawPose(e){return this._rawHumanBones.setPose(e)}setNormalizedPose(e){return this._normalizedHumanBones.setPose(e)}resetPose(){return console.warn("VRMHumanoid: resetPose() is deprecated. Use either resetRawPose() or resetNormalizedPose() instead."),this.resetRawPose()}resetRawPose(){return this._rawHumanBones.resetPose()}resetNormalizedPose(){return this._normalizedHumanBones.resetPose()}getBone(e){return console.warn("VRMHumanoid: getBone() is deprecated. Use either getRawBone() or getNormalizedBone() instead."),this.getRawBone(e)}getRawBone(e){return this._rawHumanBones.getBone(e)}getNormalizedBone(e){return this._normalizedHumanBones.getBone(e)}getBoneNode(e){return console.warn("VRMHumanoid: getBoneNode() is deprecated. Use either getRawBoneNode() or getNormalizedBoneNode() instead."),this.getRawBoneNode(e)}getRawBoneNode(e){return this._rawHumanBones.getBoneNode(e)}getNormalizedBoneNode(e){return this._normalizedHumanBones.getBoneNode(e)}update(){this.autoUpdateHumanBones&&this._normalizedHumanBones.update()}},gE={Hips:"hips",Spine:"spine",Head:"head",LeftUpperLeg:"leftUpperLeg",LeftLowerLeg:"leftLowerLeg",LeftFoot:"leftFoot",RightUpperLeg:"rightUpperLeg",RightLowerLeg:"rightLowerLeg",RightFoot:"rightFoot",LeftUpperArm:"leftUpperArm",LeftLowerArm:"leftLowerArm",LeftHand:"leftHand",RightUpperArm:"rightUpperArm",RightLowerArm:"rightLowerArm",RightHand:"rightHand"},vE=new Set(["1.0","1.0-beta"]),rm={leftThumbProximal:"leftThumbMetacarpal",leftThumbIntermediate:"leftThumbProximal",rightThumbProximal:"rightThumbMetacarpal",rightThumbIntermediate:"rightThumbProximal"},_E=class{get name(){return"VRMHumanoidLoaderPlugin"}constructor(i,e){this.parser=i,this.helperRoot=e?.helperRoot,this.autoUpdateHumanBones=e?.autoUpdateHumanBones}afterRoot(i){return Lt(this,null,function*(){i.userData.vrmHumanoid=yield this._import(i)})}_import(i){return Lt(this,null,function*(){const e=yield this._v1Import(i);if(e)return e;const t=yield this._v0Import(i);return t||null})}_v1Import(i){return Lt(this,null,function*(){var e,t;const n=this.parser.json;if(!(((e=n.extensionsUsed)==null?void 0:e.indexOf("VRMC_vrm"))!==-1))return null;const s=(t=n.extensions)==null?void 0:t.VRMC_vrm;if(!s)return null;const o=s.specVersion;if(!vE.has(o))return console.warn(`VRMHumanoidLoaderPlugin: Unknown VRMC_vrm specVersion "${o}"`),null;const a=s.humanoid;if(!a)return null;const l=a.humanBones.leftThumbIntermediate!=null||a.humanBones.rightThumbIntermediate!=null,c={};a.humanBones!=null&&(yield Promise.all(Object.entries(a.humanBones).map(h=>Lt(this,[h],function*([d,f]){let m=d;const v=f.node;if(l){const p=rm[m];p!=null&&(m=p)}const g=yield this.parser.getDependency("node",v);if(g==null){console.warn(`A glTF node bound to the humanoid bone ${m} (index = ${v}) does not exist`);return}c[m]={node:g}}))));const u=new im(this._ensureRequiredBonesExist(c),{autoUpdateHumanBones:this.autoUpdateHumanBones});if(i.scene.add(u.normalizedHumanBonesRoot),this.helperRoot){const h=new tm(u);this.helperRoot.add(h),h.renderOrder=this.helperRoot.renderOrder}return u})}_v0Import(i){return Lt(this,null,function*(){var e;const n=(e=this.parser.json.extensions)==null?void 0:e.VRM;if(!n)return null;const r=n.humanoid;if(!r)return null;const s={};r.humanBones!=null&&(yield Promise.all(r.humanBones.map(a=>Lt(this,null,function*(){const l=a.bone,c=a.node;if(l==null||c==null)return;const u=yield this.parser.getDependency("node",c);if(u==null){console.warn(`A glTF node bound to the humanoid bone ${l} (index = ${c}) does not exist`);return}const h=rm[l],d=h??l;if(s[d]!=null){console.warn(`Multiple bone entries for ${d} detected (index = ${c}), ignoring duplicated entries.`);return}s[d]={node:u}}))));const o=new im(this._ensureRequiredBonesExist(s),{autoUpdateHumanBones:this.autoUpdateHumanBones});if(i.scene.add(o.normalizedHumanBonesRoot),this.helperRoot){const a=new tm(o);this.helperRoot.add(a),a.renderOrder=this.helperRoot.renderOrder}return o})}_ensureRequiredBonesExist(i){const e=Object.values(gE).filter(t=>i[t]==null);if(e.length>0)throw new Error(`VRMHumanoidLoaderPlugin: These humanoid bones are required but not exist: ${e.join(", ")}`);return i}},sm=class extends gt{constructor(){super(),this._currentTheta=0,this._currentRadius=0,this.theta=0,this.radius=0,this._currentTheta=0,this._currentRadius=0,this._attrPos=new Ct(new Float32Array(195),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Ct(new Uint16Array(189),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let i=!1;this._currentTheta!==this.theta&&(this._currentTheta=this.theta,i=!0),this._currentRadius!==this.radius&&(this._currentRadius=this.radius,i=!0),i&&this._buildPosition()}_buildPosition(){this._attrPos.setXYZ(0,0,0,0);for(let i=0;i<64;i++){const e=i/63*this._currentTheta;this._attrPos.setXYZ(i+1,this._currentRadius*Math.sin(e),0,this._currentRadius*Math.cos(e))}this._attrPos.needsUpdate=!0}_buildIndex(){for(let i=0;i<63;i++)this._attrIndex.setXYZ(i*3,0,i+1,i+2);this._attrIndex.needsUpdate=!0}},xE=class extends gt{constructor(){super(),this.radius=0,this._currentRadius=0,this.tail=new C,this._currentTail=new C,this._attrPos=new Ct(new Float32Array(294),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Ct(new Uint16Array(194),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let i=!1;this._currentRadius!==this.radius&&(this._currentRadius=this.radius,i=!0),this._currentTail.equals(this.tail)||(this._currentTail.copy(this.tail),i=!0),i&&this._buildPosition()}_buildPosition(){for(let i=0;i<32;i++){const e=i/16*Math.PI;this._attrPos.setXYZ(i,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+i,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+i,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.setXYZ(96,0,0,0),this._attrPos.setXYZ(97,this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let i=0;i<32;i++){const e=(i+1)%32;this._attrIndex.setXY(i*2,i,e),this._attrIndex.setXY(64+i*2,32+i,32+e),this._attrIndex.setXY(128+i*2,64+i,64+e)}this._attrIndex.setXY(192,96,97),this._attrIndex.needsUpdate=!0}},ul=new Je,om=new Je,Uo=new C,am=new C,lm=Math.sqrt(2)/2,yE=new Je(0,0,-lm,lm),ME=new C(0,1,0),SE=class extends Fe{constructor(i){super(),this.matrixAutoUpdate=!1,this.vrmLookAt=i;{const e=new sm;e.radius=.5;const t=new Wt({color:65280,transparent:!0,opacity:.5,side:vt,depthTest:!1,depthWrite:!1});this._meshPitch=new De(e,t),this.add(this._meshPitch)}{const e=new sm;e.radius=.5;const t=new Wt({color:16711680,transparent:!0,opacity:.5,side:vt,depthTest:!1,depthWrite:!1});this._meshYaw=new De(e,t),this.add(this._meshYaw)}{const e=new xE;e.radius=.1;const t=new Pr({color:16777215,depthTest:!1,depthWrite:!1});this._lineTarget=new ya(e,t),this._lineTarget.frustumCulled=!1,this.add(this._lineTarget)}}dispose(){this._meshYaw.geometry.dispose(),this._meshYaw.material.dispose(),this._meshPitch.geometry.dispose(),this._meshPitch.material.dispose(),this._lineTarget.geometry.dispose(),this._lineTarget.material.dispose()}updateMatrixWorld(i){const e=bt.DEG2RAD*this.vrmLookAt.yaw;this._meshYaw.geometry.theta=e,this._meshYaw.geometry.update();const t=bt.DEG2RAD*this.vrmLookAt.pitch;this._meshPitch.geometry.theta=t,this._meshPitch.geometry.update(),this.vrmLookAt.getLookAtWorldPosition(Uo),this.vrmLookAt.getLookAtWorldQuaternion(ul),ul.multiply(this.vrmLookAt.getFaceFrontQuaternion(om)),this._meshYaw.position.copy(Uo),this._meshYaw.quaternion.copy(ul),this._meshPitch.position.copy(Uo),this._meshPitch.quaternion.copy(ul),this._meshPitch.quaternion.multiply(om.setFromAxisAngle(ME,e)),this._meshPitch.quaternion.multiply(yE);const{target:n,autoUpdate:r}=this.vrmLookAt;n!=null&&r&&(n.getWorldPosition(am).sub(Uo),this._lineTarget.geometry.tail.copy(am),this._lineTarget.geometry.update(),this._lineTarget.position.copy(Uo)),super.updateMatrixWorld(i)}},wE=new C,bE=new C;function $h(i,e){return i.matrixWorld.decompose(wE,e,bE),e}function wl(i){return[Math.atan2(-i.z,i.x),Math.atan2(i.y,Math.sqrt(i.x*i.x+i.z*i.z))]}function cm(i){const e=Math.round(i/2/Math.PI);return i-2*Math.PI*e}var um=new C(0,0,1),TE=new C,EE=new C,AE=new C,RE=new Je,wu=new Je,hm=new Je,CE=new Je,bu=new vn,v0=class _0{constructor(e,t){this.offsetFromHeadBone=new C,this.autoUpdate=!0,this.faceFront=new C(0,0,1),this.humanoid=e,this.applier=t,this._yaw=0,this._pitch=0,this._needsUpdate=!0,this._restHeadWorldQuaternion=this.getLookAtWorldQuaternion(new Je)}get yaw(){return this._yaw}set yaw(e){this._yaw=e,this._needsUpdate=!0}get pitch(){return this._pitch}set pitch(e){this._pitch=e,this._needsUpdate=!0}get euler(){return console.warn("VRMLookAt: euler is deprecated. use getEuler() instead."),this.getEuler(new vn)}getEuler(e){return e.set(bt.DEG2RAD*this._pitch,bt.DEG2RAD*this._yaw,0,"YXZ")}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMLookAt: humanoid must be same in order to copy");return this.offsetFromHeadBone.copy(e.offsetFromHeadBone),this.applier=e.applier,this.autoUpdate=e.autoUpdate,this.target=e.target,this.faceFront.copy(e.faceFront),this}clone(){return new _0(this.humanoid,this.applier).copy(this)}reset(){this._yaw=0,this._pitch=0,this._needsUpdate=!0}getLookAtWorldPosition(e){const t=this.humanoid.getRawBoneNode("head");return e.copy(this.offsetFromHeadBone).applyMatrix4(t.matrixWorld)}getLookAtWorldQuaternion(e){const t=this.humanoid.getRawBoneNode("head");return $h(t,e)}getFaceFrontQuaternion(e){if(this.faceFront.distanceToSquared(um)<.01)return e.copy(this._restHeadWorldQuaternion).invert();const[t,n]=wl(this.faceFront);return bu.set(0,.5*Math.PI+t,n,"YZX"),e.setFromEuler(bu).premultiply(CE.copy(this._restHeadWorldQuaternion).invert())}getLookAtWorldDirection(e){return this.getLookAtWorldQuaternion(wu),this.getFaceFrontQuaternion(hm),e.copy(um).applyQuaternion(wu).applyQuaternion(hm).applyEuler(this.getEuler(bu))}lookAt(e){const t=RE.copy(this._restHeadWorldQuaternion).multiply(p0(this.getLookAtWorldQuaternion(wu))),n=this.getLookAtWorldPosition(EE),r=AE.copy(e).sub(n).applyQuaternion(t).normalize(),[s,o]=wl(this.faceFront),[a,l]=wl(r),c=cm(a-s),u=cm(o-l);this._yaw=bt.RAD2DEG*c,this._pitch=bt.RAD2DEG*u,this._needsUpdate=!0}update(e){this.target!=null&&this.autoUpdate&&this.lookAt(this.target.getWorldPosition(TE)),this._needsUpdate&&(this._needsUpdate=!1,this.applier.applyYawPitch(this._yaw,this._pitch))}};v0.EULER_ORDER="YXZ";var PE=v0,IE=new C(0,0,1),xi=new Je,As=new Je,Jn=new vn(0,0,0,"YXZ"),bl=class{constructor(i,e,t,n,r){this.humanoid=i,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=t,this.rangeMapVerticalDown=n,this.rangeMapVerticalUp=r,this.faceFront=new C(0,0,1),this._restQuatLeftEye=new Je,this._restQuatRightEye=new Je,this._restLeftEyeParentWorldQuat=new Je,this._restRightEyeParentWorldQuat=new Je;const s=this.humanoid.getRawBoneNode("leftEye"),o=this.humanoid.getRawBoneNode("rightEye");s&&(this._restQuatLeftEye.copy(s.quaternion),$h(s.parent,this._restLeftEyeParentWorldQuat)),o&&(this._restQuatRightEye.copy(o.quaternion),$h(o.parent,this._restRightEyeParentWorldQuat))}applyYawPitch(i,e){const t=this.humanoid.getRawBoneNode("leftEye"),n=this.humanoid.getRawBoneNode("rightEye"),r=this.humanoid.getNormalizedBoneNode("leftEye"),s=this.humanoid.getNormalizedBoneNode("rightEye");t&&(e<0?Jn.x=-bt.DEG2RAD*this.rangeMapVerticalDown.map(-e):Jn.x=bt.DEG2RAD*this.rangeMapVerticalUp.map(e),i<0?Jn.y=-bt.DEG2RAD*this.rangeMapHorizontalInner.map(-i):Jn.y=bt.DEG2RAD*this.rangeMapHorizontalOuter.map(i),xi.setFromEuler(Jn),this._getWorldFaceFrontQuat(As),r.quaternion.copy(As).multiply(xi).multiply(As.invert()),xi.copy(this._restLeftEyeParentWorldQuat),t.quaternion.copy(r.quaternion).multiply(xi).premultiply(xi.invert()).multiply(this._restQuatLeftEye)),n&&(e<0?Jn.x=-bt.DEG2RAD*this.rangeMapVerticalDown.map(-e):Jn.x=bt.DEG2RAD*this.rangeMapVerticalUp.map(e),i<0?Jn.y=-bt.DEG2RAD*this.rangeMapHorizontalOuter.map(-i):Jn.y=bt.DEG2RAD*this.rangeMapHorizontalInner.map(i),xi.setFromEuler(Jn),this._getWorldFaceFrontQuat(As),s.quaternion.copy(As).multiply(xi).multiply(As.invert()),xi.copy(this._restRightEyeParentWorldQuat),n.quaternion.copy(s.quaternion).multiply(xi).premultiply(xi.invert()).multiply(this._restQuatRightEye))}lookAt(i){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");const e=bt.RAD2DEG*i.y,t=bt.RAD2DEG*i.x;this.applyYawPitch(e,t)}_getWorldFaceFrontQuat(i){if(this.faceFront.distanceToSquared(IE)<.01)return i.identity();const[e,t]=wl(this.faceFront);return Jn.set(0,.5*Math.PI+e,t,"YZX"),i.setFromEuler(Jn)}};bl.type="bone";var jh=class{constructor(i,e,t,n,r){this.expressions=i,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=t,this.rangeMapVerticalDown=n,this.rangeMapVerticalUp=r}applyYawPitch(i,e){e<0?(this.expressions.setValue("lookDown",0),this.expressions.setValue("lookUp",this.rangeMapVerticalUp.map(-e))):(this.expressions.setValue("lookUp",0),this.expressions.setValue("lookDown",this.rangeMapVerticalDown.map(e))),i<0?(this.expressions.setValue("lookLeft",0),this.expressions.setValue("lookRight",this.rangeMapHorizontalOuter.map(-i))):(this.expressions.setValue("lookRight",0),this.expressions.setValue("lookLeft",this.rangeMapHorizontalOuter.map(i)))}lookAt(i){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");const e=bt.RAD2DEG*i.y,t=bt.RAD2DEG*i.x;this.applyYawPitch(e,t)}};jh.type="expression";var dm=class{constructor(i,e){this.inputMaxValue=i,this.outputScale=e}map(i){return this.outputScale*o0(i/this.inputMaxValue)}},LE=new Set(["1.0","1.0-beta"]),hl=.01,DE=class{get name(){return"VRMLookAtLoaderPlugin"}constructor(i,e){this.parser=i,this.helperRoot=e?.helperRoot}afterRoot(i){return Lt(this,null,function*(){const e=i.userData.vrmHumanoid;if(e===null)return;if(e===void 0)throw new Error("VRMLookAtLoaderPlugin: vrmHumanoid is undefined. VRMHumanoidLoaderPlugin have to be used first");const t=i.userData.vrmExpressionManager;if(t!==null){if(t===void 0)throw new Error("VRMLookAtLoaderPlugin: vrmExpressionManager is undefined. VRMExpressionLoaderPlugin have to be used first");i.userData.vrmLookAt=yield this._import(i,e,t)}})}_import(i,e,t){return Lt(this,null,function*(){if(e==null||t==null)return null;const n=yield this._v1Import(i,e,t);if(n)return n;const r=yield this._v0Import(i,e,t);return r||null})}_v1Import(i,e,t){return Lt(this,null,function*(){var n,r,s;const o=this.parser.json;if(!(((n=o.extensionsUsed)==null?void 0:n.indexOf("VRMC_vrm"))!==-1))return null;const l=(r=o.extensions)==null?void 0:r.VRMC_vrm;if(!l)return null;const c=l.specVersion;if(!LE.has(c))return console.warn(`VRMLookAtLoaderPlugin: Unknown VRMC_vrm specVersion "${c}"`),null;const u=l.lookAt;if(!u)return null;const h=u.type==="expression"?1:10,d=this._v1ImportRangeMap(u.rangeMapHorizontalInner,h),f=this._v1ImportRangeMap(u.rangeMapHorizontalOuter,h),m=this._v1ImportRangeMap(u.rangeMapVerticalDown,h),v=this._v1ImportRangeMap(u.rangeMapVerticalUp,h);let g;u.type==="expression"?g=new jh(t,d,f,m,v):g=new bl(e,d,f,m,v);const p=this._importLookAt(e,g);return p.offsetFromHeadBone.fromArray((s=u.offsetFromHeadBone)!=null?s:[0,.06,0]),p})}_v1ImportRangeMap(i,e){var t,n;let r=(t=i?.inputMaxValue)!=null?t:90;const s=(n=i?.outputScale)!=null?n:e;return r<hl&&(console.warn("VRMLookAtLoaderPlugin: inputMaxValue of a range map is too small. Consider reviewing the range map!"),r=hl),new dm(r,s)}_v0Import(i,e,t){return Lt(this,null,function*(){var n,r,s,o;const l=(n=this.parser.json.extensions)==null?void 0:n.VRM;if(!l)return null;const c=l.firstPerson;if(!c)return null;const u=c.lookAtTypeName==="BlendShape"?1:10,h=this._v0ImportDegreeMap(c.lookAtHorizontalInner,u),d=this._v0ImportDegreeMap(c.lookAtHorizontalOuter,u),f=this._v0ImportDegreeMap(c.lookAtVerticalDown,u),m=this._v0ImportDegreeMap(c.lookAtVerticalUp,u);let v;c.lookAtTypeName==="BlendShape"?v=new jh(t,h,d,f,m):v=new bl(e,h,d,f,m);const g=this._importLookAt(e,v);return c.firstPersonBoneOffset?g.offsetFromHeadBone.set((r=c.firstPersonBoneOffset.x)!=null?r:0,(s=c.firstPersonBoneOffset.y)!=null?s:.06,-((o=c.firstPersonBoneOffset.z)!=null?o:0)):g.offsetFromHeadBone.set(0,.06,0),g.faceFront.set(0,0,-1),v instanceof bl&&v.faceFront.set(0,0,-1),g})}_v0ImportDegreeMap(i,e){var t,n;const r=i?.curve;JSON.stringify(r)!=="[0,0,0,1,1,1,1,0]"&&console.warn("Curves of LookAtDegreeMap defined in VRM 0.0 are not supported");let s=(t=i?.xRange)!=null?t:90;const o=(n=i?.yRange)!=null?n:e;return s<hl&&(console.warn("VRMLookAtLoaderPlugin: xRange of a degree map is too small. Consider reviewing the degree map!"),s=hl),new dm(s,o)}_importLookAt(i,e){const t=new PE(i,e);if(this.helperRoot){const n=new SE(t);this.helperRoot.add(n),n.renderOrder=this.helperRoot.renderOrder}return t}};function NE(i,e){return typeof i!="string"||i===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(i)&&(e=e.replace(/(^https?:\/\/[^/]+).*/i,"$1")),/^(https?:)?\/\//i.test(i)||/^data:.*,.*$/i.test(i)||/^blob:.*$/i.test(i)?i:e+i)}var UE=new Set(["1.0","1.0-beta"]),OE=class{get name(){return"VRMMetaLoaderPlugin"}constructor(i,e){var t,n,r;this.parser=i,this.needThumbnailImage=(t=e?.needThumbnailImage)!=null?t:!1,this.acceptLicenseUrls=(n=e?.acceptLicenseUrls)!=null?n:["https://vrm.dev/licenses/1.0/"],this.acceptV0Meta=(r=e?.acceptV0Meta)!=null?r:!0}afterRoot(i){return Lt(this,null,function*(){i.userData.vrmMeta=yield this._import(i)})}_import(i){return Lt(this,null,function*(){const e=yield this._v1Import(i);if(e!=null)return e;const t=yield this._v0Import(i);return t??null})}_v1Import(i){return Lt(this,null,function*(){var e,t,n;const r=this.parser.json;if(!(((e=r.extensionsUsed)==null?void 0:e.indexOf("VRMC_vrm"))!==-1))return null;const o=(t=r.extensions)==null?void 0:t.VRMC_vrm;if(o==null)return null;const a=o.specVersion;if(!UE.has(a))return console.warn(`VRMMetaLoaderPlugin: Unknown VRMC_vrm specVersion "${a}"`),null;const l=o.meta;if(!l)return null;const c=l.licenseUrl;if(!new Set(this.acceptLicenseUrls).has(c))throw new Error(`VRMMetaLoaderPlugin: The license url "${c}" is not accepted`);let h;return this.needThumbnailImage&&l.thumbnailImage!=null&&(h=(n=yield this._extractGLTFImage(l.thumbnailImage))!=null?n:void 0),{metaVersion:"1",name:l.name,version:l.version,authors:l.authors,copyrightInformation:l.copyrightInformation,contactInformation:l.contactInformation,references:l.references,thirdPartyLicenses:l.thirdPartyLicenses,thumbnailImage:h,licenseUrl:l.licenseUrl,avatarPermission:l.avatarPermission,allowExcessivelyViolentUsage:l.allowExcessivelyViolentUsage,allowExcessivelySexualUsage:l.allowExcessivelySexualUsage,commercialUsage:l.commercialUsage,allowPoliticalOrReligiousUsage:l.allowPoliticalOrReligiousUsage,allowAntisocialOrHateUsage:l.allowAntisocialOrHateUsage,creditNotation:l.creditNotation,allowRedistribution:l.allowRedistribution,modification:l.modification,otherLicenseUrl:l.otherLicenseUrl}})}_v0Import(i){return Lt(this,null,function*(){var e;const n=(e=this.parser.json.extensions)==null?void 0:e.VRM;if(!n)return null;const r=n.meta;if(!r)return null;if(!this.acceptV0Meta)throw new Error("VRMMetaLoaderPlugin: Attempted to load VRM0.0 meta but acceptV0Meta is false");let s;return this.needThumbnailImage&&r.texture!=null&&r.texture!==-1&&(s=yield this.parser.getDependency("texture",r.texture)),{metaVersion:"0",allowedUserName:r.allowedUserName,author:r.author,commercialUssageName:r.commercialUssageName,contactInformation:r.contactInformation,licenseName:r.licenseName,otherLicenseUrl:r.otherLicenseUrl,otherPermissionUrl:r.otherPermissionUrl,reference:r.reference,sexualUssageName:r.sexualUssageName,texture:s??void 0,title:r.title,version:r.version,violentUssageName:r.violentUssageName}})}_extractGLTFImage(i){return Lt(this,null,function*(){var e;const n=(e=this.parser.json.images)==null?void 0:e[i];if(n==null)return console.warn(`VRMMetaLoaderPlugin: Attempt to use images[${i}] of glTF as a thumbnail but the image doesn't exist`),null;let r=n.uri;if(n.bufferView!=null){const o=yield this.parser.getDependency("bufferView",n.bufferView),a=new Blob([o],{type:n.mimeType});r=URL.createObjectURL(a)}return r==null?(console.warn(`VRMMetaLoaderPlugin: Attempt to use images[${i}] of glTF as a thumbnail but the image couldn't load properly`),null):yield new Eg().loadAsync(NE(r,this.parser.options.path)).catch(o=>(console.error(o),console.warn("VRMMetaLoaderPlugin: Failed to load a thumbnail image"),null))})}},FE=class{constructor(i){this.scene=i.scene,this.meta=i.meta,this.humanoid=i.humanoid,this.expressionManager=i.expressionManager,this.firstPerson=i.firstPerson,this.lookAt=i.lookAt}update(i){this.humanoid.update(),this.lookAt&&this.lookAt.update(i),this.expressionManager&&this.expressionManager.update()}},BE=class extends FE{constructor(i){super(i),this.materials=i.materials,this.springBoneManager=i.springBoneManager,this.nodeConstraintManager=i.nodeConstraintManager}update(i){super.update(i),this.nodeConstraintManager&&this.nodeConstraintManager.update(),this.springBoneManager&&this.springBoneManager.update(i),this.materials&&this.materials.forEach(e=>{e.update&&e.update(i)})}},kE=Object.defineProperty,fm=Object.getOwnPropertySymbols,zE=Object.prototype.hasOwnProperty,VE=Object.prototype.propertyIsEnumerable,pm=(i,e,t)=>e in i?kE(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t,mm=(i,e)=>{for(var t in e||(e={}))zE.call(e,t)&&pm(i,t,e[t]);if(fm)for(var t of fm(e))VE.call(e,t)&&pm(i,t,e[t]);return i},Yr=(i,e,t)=>new Promise((n,r)=>{var s=l=>{try{a(t.next(l))}catch(c){r(c)}},o=l=>{try{a(t.throw(l))}catch(c){r(c)}},a=l=>l.done?n(l.value):Promise.resolve(l.value).then(s,o);a((t=t.apply(i,e)).next())}),HE={"":3e3,srgb:3001};function GE(i,e){parseInt(Kr,10)>=152?i.colorSpace=e:i.encoding=HE[e]}var WE=class{get pending(){return Promise.all(this._pendings)}constructor(i,e){this._parser=i,this._materialParams=e,this._pendings=[]}assignPrimitive(i,e){e!=null&&(this._materialParams[i]=e)}assignColor(i,e,t){e!=null&&(this._materialParams[i]=new Oe().fromArray(e),t&&this._materialParams[i].convertSRGBToLinear())}assignTexture(i,e,t){return Yr(this,null,function*(){const n=Yr(this,null,function*(){e!=null&&(yield this._parser.assignTexture(this._materialParams,i,e),t&&GE(this._materialParams[i],"srgb"))});return this._pendings.push(n),n})}assignTextureByIndex(i,e,t){return Yr(this,null,function*(){return this.assignTexture(i,e!=null?{index:e}:void 0,t)})}},XE=`// #define PHONG

varying vec3 vViewPosition;

#ifndef FLAT_SHADED
  varying vec3 vNormal;
#endif

#include <common>

// #include <uv_pars_vertex>
#ifdef MTOON_USE_UV
  varying vec2 vUv;

  // COMPAT: pre-r151 uses a common uvTransform
  #if THREE_VRM_THREE_REVISION < 151
    uniform mat3 uvTransform;
  #endif
#endif

// #include <uv2_pars_vertex>
// COMAPT: pre-r151 uses uv2 for lightMap and aoMap
#if THREE_VRM_THREE_REVISION < 151
  #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
    attribute vec2 uv2;
    varying vec2 vUv2;
    uniform mat3 uv2Transform;
  #endif
#endif

// #include <displacementmap_pars_vertex>
// #include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

#ifdef USE_OUTLINEWIDTHMULTIPLYTEXTURE
  uniform sampler2D outlineWidthMultiplyTexture;
  uniform mat3 outlineWidthMultiplyTextureUvTransform;
#endif

uniform float outlineWidthFactor;

void main() {

  // #include <uv_vertex>
  #ifdef MTOON_USE_UV
    // COMPAT: pre-r151 uses a common uvTransform
    #if THREE_VRM_THREE_REVISION >= 151
      vUv = uv;
    #else
      vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
    #endif
  #endif

  // #include <uv2_vertex>
  // COMAPT: pre-r151 uses uv2 for lightMap and aoMap
  #if THREE_VRM_THREE_REVISION < 151
    #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
      vUv2 = ( uv2Transform * vec3( uv2, 1 ) ).xy;
    #endif
  #endif

  #include <color_vertex>

  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>

  // we need this to compute the outline properly
  objectNormal = normalize( objectNormal );

  #include <defaultnormal_vertex>

  #ifndef FLAT_SHADED // Normal computed with derivatives when FLAT_SHADED
    vNormal = normalize( transformedNormal );
  #endif

  #include <begin_vertex>

  #include <morphtarget_vertex>
  #include <skinning_vertex>
  // #include <displacementmap_vertex>
  #include <project_vertex>
  #include <logdepthbuf_vertex>
  #include <clipping_planes_vertex>

  vViewPosition = - mvPosition.xyz;

  #ifdef OUTLINE
    float worldNormalLength = length( transformedNormal );
    vec3 outlineOffset = outlineWidthFactor * worldNormalLength * objectNormal;

    #ifdef USE_OUTLINEWIDTHMULTIPLYTEXTURE
      vec2 outlineWidthMultiplyTextureUv = ( outlineWidthMultiplyTextureUvTransform * vec3( vUv, 1 ) ).xy;
      float outlineTex = texture2D( outlineWidthMultiplyTexture, outlineWidthMultiplyTextureUv ).g;
      outlineOffset *= outlineTex;
    #endif

    #ifdef OUTLINE_WIDTH_SCREEN
      outlineOffset *= vViewPosition.z / projectionMatrix[ 1 ].y;
    #endif

    gl_Position = projectionMatrix * modelViewMatrix * vec4( outlineOffset + transformed, 1.0 );

    gl_Position.z += 1E-6 * gl_Position.w; // anti-artifact magic
  #endif

  #include <worldpos_vertex>
  // #include <envmap_vertex>
  #include <shadowmap_vertex>
  #include <fog_vertex>

}`,qE=`// #define PHONG

uniform vec3 litFactor;

uniform float opacity;

uniform vec3 shadeColorFactor;
#ifdef USE_SHADEMULTIPLYTEXTURE
  uniform sampler2D shadeMultiplyTexture;
  uniform mat3 shadeMultiplyTextureUvTransform;
#endif

uniform float shadingShiftFactor;
uniform float shadingToonyFactor;

#ifdef USE_SHADINGSHIFTTEXTURE
  uniform sampler2D shadingShiftTexture;
  uniform mat3 shadingShiftTextureUvTransform;
  uniform float shadingShiftTextureScale;
#endif

uniform float giEqualizationFactor;

uniform vec3 parametricRimColorFactor;
#ifdef USE_RIMMULTIPLYTEXTURE
  uniform sampler2D rimMultiplyTexture;
  uniform mat3 rimMultiplyTextureUvTransform;
#endif
uniform float rimLightingMixFactor;
uniform float parametricRimFresnelPowerFactor;
uniform float parametricRimLiftFactor;

#ifdef USE_MATCAPTEXTURE
  uniform vec3 matcapFactor;
  uniform sampler2D matcapTexture;
  uniform mat3 matcapTextureUvTransform;
#endif

uniform vec3 emissive;
uniform float emissiveIntensity;

uniform vec3 outlineColorFactor;
uniform float outlineLightingMixFactor;

#ifdef USE_UVANIMATIONMASKTEXTURE
  uniform sampler2D uvAnimationMaskTexture;
  uniform mat3 uvAnimationMaskTextureUvTransform;
#endif

uniform float uvAnimationScrollXOffset;
uniform float uvAnimationScrollYOffset;
uniform float uvAnimationRotationPhase;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>

// #include <uv_pars_fragment>
#if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
  varying vec2 vUv;
#endif

// #include <uv2_pars_fragment>
// COMAPT: pre-r151 uses uv2 for lightMap and aoMap
#if THREE_VRM_THREE_REVISION < 151
  #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
    varying vec2 vUv2;
  #endif
#endif

#include <map_pars_fragment>

#ifdef USE_MAP
  uniform mat3 mapUvTransform;
#endif

// #include <alphamap_pars_fragment>

#include <alphatest_pars_fragment>

#include <aomap_pars_fragment>
// #include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>

#ifdef USE_EMISSIVEMAP
  uniform mat3 emissiveMapUvTransform;
#endif

// #include <envmap_common_pars_fragment>
// #include <envmap_pars_fragment>
// #include <cube_uv_reflection_fragment>
#include <fog_pars_fragment>

// #include <bsdfs>
// COMPAT: pre-r151 doesn't have BRDF_Lambert in <common>
#if THREE_VRM_THREE_REVISION < 151
  vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
    return RECIPROCAL_PI * diffuseColor;
  }
#endif

#include <lights_pars_begin>

#include <normal_pars_fragment>

// #include <lights_phong_pars_fragment>
varying vec3 vViewPosition;

struct MToonMaterial {
  vec3 diffuseColor;
  vec3 shadeColor;
  float shadingShift;
};

float linearstep( float a, float b, float t ) {
  return clamp( ( t - a ) / ( b - a ), 0.0, 1.0 );
}

/**
 * Convert NdotL into toon shading factor using shadingShift and shadingToony
 */
float getShading(
  const in float dotNL,
  const in float shadow,
  const in float shadingShift
) {
  float shading = dotNL;
  shading = shading + shadingShift;
  shading = linearstep( -1.0 + shadingToonyFactor, 1.0 - shadingToonyFactor, shading );
  shading *= shadow;
  return shading;
}

/**
 * Mix diffuseColor and shadeColor using shading factor and light color
 */
vec3 getDiffuse(
  const in MToonMaterial material,
  const in float shading,
  in vec3 lightColor
) {
  #ifdef DEBUG_LITSHADERATE
    return vec3( BRDF_Lambert( shading * lightColor ) );
  #endif

  vec3 col = lightColor * BRDF_Lambert( mix( material.shadeColor, material.diffuseColor, shading ) );

  // The "comment out if you want to PBR absolutely" line
  #ifdef V0_COMPAT_SHADE
    col = min( col, material.diffuseColor );
  #endif

  return col;
}

// COMPAT: pre-r156 uses a struct GeometricContext
#if THREE_VRM_THREE_REVISION >= 157
  void RE_Direct_MToon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in MToonMaterial material, const in float shadow, inout ReflectedLight reflectedLight ) {
    float dotNL = clamp( dot( geometryNormal, directLight.direction ), -1.0, 1.0 );
    vec3 irradiance = directLight.color;

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;

    irradiance *= dotNL;

    float shading = getShading( dotNL, shadow, material.shadingShift );

    // toon shaded diffuse
    reflectedLight.directDiffuse += getDiffuse( material, shading, directLight.color );
  }

  void RE_IndirectDiffuse_MToon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in MToonMaterial material, inout ReflectedLight reflectedLight ) {
    // indirect diffuse will use diffuseColor, no shadeColor involved
    reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;
  }
#else
  void RE_Direct_MToon( const in IncidentLight directLight, const in GeometricContext geometry, const in MToonMaterial material, const in float shadow, inout ReflectedLight reflectedLight ) {
    float dotNL = clamp( dot( geometry.normal, directLight.direction ), -1.0, 1.0 );
    vec3 irradiance = directLight.color;

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;

    irradiance *= dotNL;

    float shading = getShading( dotNL, shadow, material.shadingShift );

    // toon shaded diffuse
    reflectedLight.directDiffuse += getDiffuse( material, shading, directLight.color );
  }

  void RE_IndirectDiffuse_MToon( const in vec3 irradiance, const in GeometricContext geometry, const in MToonMaterial material, inout ReflectedLight reflectedLight ) {
    // indirect diffuse will use diffuseColor, no shadeColor involved
    reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;
  }
#endif

#define RE_Direct RE_Direct_MToon
#define RE_IndirectDiffuse RE_IndirectDiffuse_MToon
#define Material_LightProbeLOD( material ) (0)

#include <shadowmap_pars_fragment>
// #include <bumpmap_pars_fragment>

// #include <normalmap_pars_fragment>
#ifdef USE_NORMALMAP

  uniform sampler2D normalMap;
  uniform mat3 normalMapUvTransform;
  uniform vec2 normalScale;

#endif

// COMPAT: pre-r151
// USE_NORMALMAP_OBJECTSPACE used to be OBJECTSPACE_NORMALMAP in pre-r151
#if defined( USE_NORMALMAP_OBJECTSPACE ) || defined( OBJECTSPACE_NORMALMAP )

  uniform mat3 normalMatrix;

#endif

// COMPAT: pre-r151
// USE_NORMALMAP_TANGENTSPACE used to be TANGENTSPACE_NORMALMAP in pre-r151
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( TANGENTSPACE_NORMALMAP ) )

  // Per-Pixel Tangent Space Normal Mapping
  // http://hacksoflife.blogspot.ch/2009/11/per-pixel-tangent-space-normal-mapping.html

  // three-vrm specific change: it requires \`uv\` as an input in order to support uv scrolls

  // Temporary compat against shader change @ Three.js r126, r151
  #if THREE_VRM_THREE_REVISION >= 151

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

  #else

    vec3 perturbNormal2Arb( vec2 uv, vec3 eye_pos, vec3 surf_norm, vec3 mapN, float faceDirection ) {

      vec3 q0 = vec3( dFdx( eye_pos.x ), dFdx( eye_pos.y ), dFdx( eye_pos.z ) );
      vec3 q1 = vec3( dFdy( eye_pos.x ), dFdy( eye_pos.y ), dFdy( eye_pos.z ) );
      vec2 st0 = dFdx( uv.st );
      vec2 st1 = dFdy( uv.st );

      vec3 N = normalize( surf_norm );

      vec3 q1perp = cross( q1, N );
      vec3 q0perp = cross( N, q0 );

      vec3 T = q1perp * st0.x + q0perp * st1.x;
      vec3 B = q1perp * st0.y + q0perp * st1.y;

      // three-vrm specific change: Workaround for the issue that happens when delta of uv = 0.0
      // TODO: Is this still required? Or shall I make a PR about it?
      if ( length( T ) == 0.0 || length( B ) == 0.0 ) {
        return surf_norm;
      }

      float det = max( dot( T, T ), dot( B, B ) );
      float scale = ( det == 0.0 ) ? 0.0 : faceDirection * inversesqrt( det );

      return normalize( T * ( mapN.x * scale ) + B * ( mapN.y * scale ) + N * mapN.z );

    }

  #endif

#endif

// #include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

// == post correction ==========================================================
void postCorrection() {
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
  #include <premultiplied_alpha_fragment>
  #include <dithering_fragment>
}

// == main procedure ===========================================================
void main() {
  #include <clipping_planes_fragment>

  vec2 uv = vec2(0.5, 0.5);

  #if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
    uv = vUv;

    float uvAnimMask = 1.0;
    #ifdef USE_UVANIMATIONMASKTEXTURE
      vec2 uvAnimationMaskTextureUv = ( uvAnimationMaskTextureUvTransform * vec3( uv, 1 ) ).xy;
      uvAnimMask = texture2D( uvAnimationMaskTexture, uvAnimationMaskTextureUv ).b;
    #endif

    float uvRotCos = cos( uvAnimationRotationPhase * uvAnimMask );
    float uvRotSin = sin( uvAnimationRotationPhase * uvAnimMask );
    uv = mat2( uvRotCos, -uvRotSin, uvRotSin, uvRotCos ) * ( uv - 0.5 ) + 0.5;
    uv = uv + vec2( uvAnimationScrollXOffset, uvAnimationScrollYOffset ) * uvAnimMask;
  #endif

  #ifdef DEBUG_UV
    gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
    #if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
      gl_FragColor = vec4( uv, 0.0, 1.0 );
    #endif
    return;
  #endif

  vec4 diffuseColor = vec4( litFactor, opacity );
  ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
  vec3 totalEmissiveRadiance = emissive * emissiveIntensity;

  #include <logdepthbuf_fragment>

  // #include <map_fragment>
  #ifdef USE_MAP
    vec2 mapUv = ( mapUvTransform * vec3( uv, 1 ) ).xy;
    vec4 sampledDiffuseColor = texture2D( map, mapUv );
    #ifdef DECODE_VIDEO_TEXTURE
      sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
    #endif
    diffuseColor *= sampledDiffuseColor;
  #endif

  // #include <color_fragment>
  #if ( defined( USE_COLOR ) && !defined( IGNORE_VERTEX_COLOR ) )
    diffuseColor.rgb *= vColor;
  #endif

  // #include <alphamap_fragment>

  #include <alphatest_fragment>

  // #include <specularmap_fragment>

  // #include <normal_fragment_begin>
  float faceDirection = gl_FrontFacing ? 1.0 : -1.0;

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

  #ifdef USE_NORMALMAP

    vec2 normalMapUv = ( normalMapUvTransform * vec3( uv, 1 ) ).xy;

  #endif

  #ifdef USE_NORMALMAP_TANGENTSPACE

    #ifdef USE_TANGENT

      mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );

    #else

      mat3 tbn = getTangentFrame( - vViewPosition, normal, normalMapUv );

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

  // non perturbed normal for clearcoat among others

  vec3 nonPerturbedNormal = normal;

  #ifdef OUTLINE
    normal *= -1.0;
  #endif

  // #include <normal_fragment_maps>

  // COMPAT: pre-r151
  // USE_NORMALMAP_OBJECTSPACE used to be OBJECTSPACE_NORMALMAP in pre-r151
  #if defined( USE_NORMALMAP_OBJECTSPACE ) || defined( OBJECTSPACE_NORMALMAP )

    normal = texture2D( normalMap, normalMapUv ).xyz * 2.0 - 1.0; // overrides both flatShading and attribute normals

    #ifdef FLIP_SIDED

      normal = - normal;

    #endif

    #ifdef DOUBLE_SIDED

      normal = normal * faceDirection;

    #endif

    normal = normalize( normalMatrix * normal );

  // COMPAT: pre-r151
  // USE_NORMALMAP_TANGENTSPACE used to be TANGENTSPACE_NORMALMAP in pre-r151
  #elif defined( USE_NORMALMAP_TANGENTSPACE ) || defined( TANGENTSPACE_NORMALMAP )

    vec3 mapN = texture2D( normalMap, normalMapUv ).xyz * 2.0 - 1.0;
    mapN.xy *= normalScale;

    // COMPAT: pre-r151
    #if THREE_VRM_THREE_REVISION >= 151 || defined( USE_TANGENT )

      normal = normalize( tbn * mapN );

    #else

      normal = perturbNormal2Arb( uv, -vViewPosition, normal, mapN, faceDirection );

    #endif

  #endif

  // #include <emissivemap_fragment>
  #ifdef USE_EMISSIVEMAP
    vec2 emissiveMapUv = ( emissiveMapUvTransform * vec3( uv, 1 ) ).xy;
    totalEmissiveRadiance *= texture2D( emissiveMap, emissiveMapUv ).rgb;
  #endif

  #ifdef DEBUG_NORMAL
    gl_FragColor = vec4( 0.5 + 0.5 * normal, 1.0 );
    return;
  #endif

  // -- MToon: lighting --------------------------------------------------------
  // accumulation
  // #include <lights_phong_fragment>
  MToonMaterial material;

  material.diffuseColor = diffuseColor.rgb;

  material.shadeColor = shadeColorFactor;
  #ifdef USE_SHADEMULTIPLYTEXTURE
    vec2 shadeMultiplyTextureUv = ( shadeMultiplyTextureUvTransform * vec3( uv, 1 ) ).xy;
    material.shadeColor *= texture2D( shadeMultiplyTexture, shadeMultiplyTextureUv ).rgb;
  #endif

  #if ( defined( USE_COLOR ) && !defined( IGNORE_VERTEX_COLOR ) )
    material.shadeColor.rgb *= vColor;
  #endif

  material.shadingShift = shadingShiftFactor;
  #ifdef USE_SHADINGSHIFTTEXTURE
    vec2 shadingShiftTextureUv = ( shadingShiftTextureUvTransform * vec3( uv, 1 ) ).xy;
    material.shadingShift += texture2D( shadingShiftTexture, shadingShiftTextureUv ).r * shadingShiftTextureScale;
  #endif

  // #include <lights_fragment_begin>

  // MToon Specific changes:
  // Since we want to take shadows into account of shading instead of irradiance,
  // we had to modify the codes that multiplies the results of shadowmap into color of direct lights.

  // COMPAT: pre-r156 uses a struct GeometricContext
  #if THREE_VRM_THREE_REVISION >= 157
    vec3 geometryPosition = - vViewPosition;
    vec3 geometryNormal = normal;
    vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

    vec3 geometryClearcoatNormal;

    #ifdef USE_CLEARCOAT

      geometryClearcoatNormal = clearcoatNormal;

    #endif
  #else
    GeometricContext geometry;

    geometry.position = - vViewPosition;
    geometry.normal = normal;
    geometry.viewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

    #ifdef USE_CLEARCOAT

      geometry.clearcoatNormal = clearcoatNormal;

    #endif
  #endif

  IncidentLight directLight;

  // since these variables will be used in unrolled loop, we have to define in prior
  float shadow;

  #if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )

    PointLight pointLight;
    #if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
    PointLightShadow pointLightShadow;
    #endif

    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {

      pointLight = pointLights[ i ];

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getPointLightInfo( pointLight, geometryPosition, directLight );
      #else
        getPointLightInfo( pointLight, geometry, directLight );
      #endif

      shadow = 1.0;
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
      pointLightShadow = pointLightShadows[ i ];
      // COMPAT: pre-r166
      // r166 introduced shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
      #else
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
      #endif
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

    }
    #pragma unroll_loop_end

  #endif

  #if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )

    SpotLight spotLight;
    #if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
    SpotLightShadow spotLightShadow;
    #endif

    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {

      spotLight = spotLights[ i ];

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getSpotLightInfo( spotLight, geometryPosition, directLight );
      #else
        getSpotLightInfo( spotLight, geometry, directLight );
      #endif

      shadow = 1.0;
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
      spotLightShadow = spotLightShadows[ i ];
      // COMPAT: pre-r166
      // r166 introduced shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotShadowCoord[ i ] ) : 1.0;
      #else
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotShadowCoord[ i ] ) : 1.0;
      #endif
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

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

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getDirectionalLightInfo( directionalLight, directLight );
      #else
        getDirectionalLightInfo( directionalLight, geometry, directLight );
      #endif

      shadow = 1.0;
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
      directionalLightShadow = directionalLightShadows[ i ];
      // COMPAT: pre-r166
      // r166 introduced shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
      #else
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
      #endif
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

    }
    #pragma unroll_loop_end

  #endif

  // #if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )

  //   RectAreaLight rectAreaLight;

  //   #pragma unroll_loop_start
  //   for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {

  //     rectAreaLight = rectAreaLights[ i ];
  //     RE_Direct_RectArea( rectAreaLight, geometry, material, reflectedLight );

  //   }
  //   #pragma unroll_loop_end

  // #endif

  #if defined( RE_IndirectDiffuse )

    vec3 iblIrradiance = vec3( 0.0 );

    vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );

    // COMPAT: pre-r156 uses a struct GeometricContext
    // COMPAT: pre-r156 doesn't have a define USE_LIGHT_PROBES
    #if THREE_VRM_THREE_REVISION >= 157
      #if defined( USE_LIGHT_PROBES )
        irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
      #endif
    #else
      irradiance += getLightProbeIrradiance( lightProbe, geometry.normal );
    #endif

    #if ( NUM_HEMI_LIGHTS > 0 )

      #pragma unroll_loop_start
      for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {

        // COMPAT: pre-r156 uses a struct GeometricContext
        #if THREE_VRM_THREE_REVISION >= 157
          irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
        #else
          irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometry.normal );
        #endif

      }
      #pragma unroll_loop_end

    #endif

  #endif

  // #if defined( RE_IndirectSpecular )

  //   vec3 radiance = vec3( 0.0 );
  //   vec3 clearcoatRadiance = vec3( 0.0 );

  // #endif

  #include <lights_fragment_maps>
  #include <lights_fragment_end>

  // modulation
  #include <aomap_fragment>

  vec3 col = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;

  #ifdef DEBUG_LITSHADERATE
    gl_FragColor = vec4( col, diffuseColor.a );
    postCorrection();
    return;
  #endif

  // -- MToon: rim lighting -----------------------------------------
  vec3 viewDir = normalize( vViewPosition );

  #ifndef PHYSICALLY_CORRECT_LIGHTS
    reflectedLight.directSpecular /= PI;
  #endif
  vec3 rimMix = mix( vec3( 1.0 ), reflectedLight.directSpecular, 1.0 );

  vec3 rim = parametricRimColorFactor * pow( saturate( 1.0 - dot( viewDir, normal ) + parametricRimLiftFactor ), parametricRimFresnelPowerFactor );

  #ifdef USE_MATCAPTEXTURE
    {
      vec3 x = normalize( vec3( viewDir.z, 0.0, -viewDir.x ) );
      vec3 y = cross( viewDir, x ); // guaranteed to be normalized
      vec2 sphereUv = 0.5 + 0.5 * vec2( dot( x, normal ), -dot( y, normal ) );
      sphereUv = ( matcapTextureUvTransform * vec3( sphereUv, 1 ) ).xy;
      vec3 matcap = texture2D( matcapTexture, sphereUv ).rgb;
      rim += matcapFactor * matcap;
    }
  #endif

  #ifdef USE_RIMMULTIPLYTEXTURE
    vec2 rimMultiplyTextureUv = ( rimMultiplyTextureUvTransform * vec3( uv, 1 ) ).xy;
    rim *= texture2D( rimMultiplyTexture, rimMultiplyTextureUv ).rgb;
  #endif

  col += rimMix * rim;

  // -- MToon: Emission --------------------------------------------------------
  col += totalEmissiveRadiance;

  // #include <envmap_fragment>

  // -- Almost done! -----------------------------------------------------------
  #if defined( OUTLINE )
    col = outlineColorFactor.rgb * mix( vec3( 1.0 ), col, outlineLightingMixFactor );
  #endif

  #ifdef OPAQUE
    diffuseColor.a = 1.0;
  #endif

  gl_FragColor = vec4( col, diffuseColor.a );
  postCorrection();
}
`,$E={None:"none"},gm={None:"none",ScreenCoordinates:"screenCoordinates"},jE={3e3:"",3001:"srgb"};function Tu(i){return parseInt(Kr,10)>=152?i.colorSpace:jE[i.encoding]}var YE=class extends si{constructor(i={}){var e;super({vertexShader:XE,fragmentShader:qE}),this.uvAnimationScrollXSpeedFactor=0,this.uvAnimationScrollYSpeedFactor=0,this.uvAnimationRotationSpeedFactor=0,this.fog=!0,this.normalMapType=ac,this._ignoreVertexColor=!0,this._v0CompatShade=!1,this._debugMode=$E.None,this._outlineWidthMode=gm.None,this._isOutline=!1,i.transparentWithZWrite&&(i.depthWrite=!0),delete i.transparentWithZWrite,i.fog=!0,i.lights=!0,i.clipping=!0,this.uniforms=md.merge([Ue.common,Ue.normalmap,Ue.emissivemap,Ue.fog,Ue.lights,{litFactor:{value:new Oe(1,1,1)},mapUvTransform:{value:new st},colorAlpha:{value:1},normalMapUvTransform:{value:new st},shadeColorFactor:{value:new Oe(0,0,0)},shadeMultiplyTexture:{value:null},shadeMultiplyTextureUvTransform:{value:new st},shadingShiftFactor:{value:0},shadingShiftTexture:{value:null},shadingShiftTextureUvTransform:{value:new st},shadingShiftTextureScale:{value:1},shadingToonyFactor:{value:.9},giEqualizationFactor:{value:.9},matcapFactor:{value:new Oe(1,1,1)},matcapTexture:{value:null},matcapTextureUvTransform:{value:new st},parametricRimColorFactor:{value:new Oe(0,0,0)},rimMultiplyTexture:{value:null},rimMultiplyTextureUvTransform:{value:new st},rimLightingMixFactor:{value:1},parametricRimFresnelPowerFactor:{value:5},parametricRimLiftFactor:{value:0},emissive:{value:new Oe(0,0,0)},emissiveIntensity:{value:1},emissiveMapUvTransform:{value:new st},outlineWidthMultiplyTexture:{value:null},outlineWidthMultiplyTextureUvTransform:{value:new st},outlineWidthFactor:{value:0},outlineColorFactor:{value:new Oe(0,0,0)},outlineLightingMixFactor:{value:1},uvAnimationMaskTexture:{value:null},uvAnimationMaskTextureUvTransform:{value:new st},uvAnimationScrollXOffset:{value:0},uvAnimationScrollYOffset:{value:0},uvAnimationRotationPhase:{value:0}},(e=i.uniforms)!=null?e:{}]),this.setValues(i),this._uploadUniformsWorkaround(),this.customProgramCacheKey=()=>[...Object.entries(this._generateDefines()).map(([t,n])=>`${t}:${n}`),this.matcapTexture?`matcapTextureColorSpace:${Tu(this.matcapTexture)}`:"",this.shadeMultiplyTexture?`shadeMultiplyTextureColorSpace:${Tu(this.shadeMultiplyTexture)}`:"",this.rimMultiplyTexture?`rimMultiplyTextureColorSpace:${Tu(this.rimMultiplyTexture)}`:""].join(","),this.onBeforeCompile=t=>{const n=parseInt(Kr,10),r=Object.entries(mm(mm({},this._generateDefines()),this.defines)).filter(([s,o])=>!!o).map(([s,o])=>`#define ${s} ${o}`).join(`
`)+`
`;t.vertexShader=r+t.vertexShader,t.fragmentShader=r+t.fragmentShader,n<154&&(t.fragmentShader=t.fragmentShader.replace("#include <colorspace_fragment>","#include <encodings_fragment>"))}}get color(){return this.uniforms.litFactor.value}set color(i){this.uniforms.litFactor.value=i}get map(){return this.uniforms.map.value}set map(i){this.uniforms.map.value=i}get normalMap(){return this.uniforms.normalMap.value}set normalMap(i){this.uniforms.normalMap.value=i}get normalScale(){return this.uniforms.normalScale.value}set normalScale(i){this.uniforms.normalScale.value=i}get emissive(){return this.uniforms.emissive.value}set emissive(i){this.uniforms.emissive.value=i}get emissiveIntensity(){return this.uniforms.emissiveIntensity.value}set emissiveIntensity(i){this.uniforms.emissiveIntensity.value=i}get emissiveMap(){return this.uniforms.emissiveMap.value}set emissiveMap(i){this.uniforms.emissiveMap.value=i}get shadeColorFactor(){return this.uniforms.shadeColorFactor.value}set shadeColorFactor(i){this.uniforms.shadeColorFactor.value=i}get shadeMultiplyTexture(){return this.uniforms.shadeMultiplyTexture.value}set shadeMultiplyTexture(i){this.uniforms.shadeMultiplyTexture.value=i}get shadingShiftFactor(){return this.uniforms.shadingShiftFactor.value}set shadingShiftFactor(i){this.uniforms.shadingShiftFactor.value=i}get shadingShiftTexture(){return this.uniforms.shadingShiftTexture.value}set shadingShiftTexture(i){this.uniforms.shadingShiftTexture.value=i}get shadingShiftTextureScale(){return this.uniforms.shadingShiftTextureScale.value}set shadingShiftTextureScale(i){this.uniforms.shadingShiftTextureScale.value=i}get shadingToonyFactor(){return this.uniforms.shadingToonyFactor.value}set shadingToonyFactor(i){this.uniforms.shadingToonyFactor.value=i}get giEqualizationFactor(){return this.uniforms.giEqualizationFactor.value}set giEqualizationFactor(i){this.uniforms.giEqualizationFactor.value=i}get matcapFactor(){return this.uniforms.matcapFactor.value}set matcapFactor(i){this.uniforms.matcapFactor.value=i}get matcapTexture(){return this.uniforms.matcapTexture.value}set matcapTexture(i){this.uniforms.matcapTexture.value=i}get parametricRimColorFactor(){return this.uniforms.parametricRimColorFactor.value}set parametricRimColorFactor(i){this.uniforms.parametricRimColorFactor.value=i}get rimMultiplyTexture(){return this.uniforms.rimMultiplyTexture.value}set rimMultiplyTexture(i){this.uniforms.rimMultiplyTexture.value=i}get rimLightingMixFactor(){return this.uniforms.rimLightingMixFactor.value}set rimLightingMixFactor(i){this.uniforms.rimLightingMixFactor.value=i}get parametricRimFresnelPowerFactor(){return this.uniforms.parametricRimFresnelPowerFactor.value}set parametricRimFresnelPowerFactor(i){this.uniforms.parametricRimFresnelPowerFactor.value=i}get parametricRimLiftFactor(){return this.uniforms.parametricRimLiftFactor.value}set parametricRimLiftFactor(i){this.uniforms.parametricRimLiftFactor.value=i}get outlineWidthMultiplyTexture(){return this.uniforms.outlineWidthMultiplyTexture.value}set outlineWidthMultiplyTexture(i){this.uniforms.outlineWidthMultiplyTexture.value=i}get outlineWidthFactor(){return this.uniforms.outlineWidthFactor.value}set outlineWidthFactor(i){this.uniforms.outlineWidthFactor.value=i}get outlineColorFactor(){return this.uniforms.outlineColorFactor.value}set outlineColorFactor(i){this.uniforms.outlineColorFactor.value=i}get outlineLightingMixFactor(){return this.uniforms.outlineLightingMixFactor.value}set outlineLightingMixFactor(i){this.uniforms.outlineLightingMixFactor.value=i}get uvAnimationMaskTexture(){return this.uniforms.uvAnimationMaskTexture.value}set uvAnimationMaskTexture(i){this.uniforms.uvAnimationMaskTexture.value=i}get uvAnimationScrollXOffset(){return this.uniforms.uvAnimationScrollXOffset.value}set uvAnimationScrollXOffset(i){this.uniforms.uvAnimationScrollXOffset.value=i}get uvAnimationScrollYOffset(){return this.uniforms.uvAnimationScrollYOffset.value}set uvAnimationScrollYOffset(i){this.uniforms.uvAnimationScrollYOffset.value=i}get uvAnimationRotationPhase(){return this.uniforms.uvAnimationRotationPhase.value}set uvAnimationRotationPhase(i){this.uniforms.uvAnimationRotationPhase.value=i}get ignoreVertexColor(){return this._ignoreVertexColor}set ignoreVertexColor(i){this._ignoreVertexColor=i,this.needsUpdate=!0}get v0CompatShade(){return this._v0CompatShade}set v0CompatShade(i){this._v0CompatShade=i,this.needsUpdate=!0}get debugMode(){return this._debugMode}set debugMode(i){this._debugMode=i,this.needsUpdate=!0}get outlineWidthMode(){return this._outlineWidthMode}set outlineWidthMode(i){this._outlineWidthMode=i,this.needsUpdate=!0}get isOutline(){return this._isOutline}set isOutline(i){this._isOutline=i,this.needsUpdate=!0}get isMToonMaterial(){return!0}update(i){this._uploadUniformsWorkaround(),this._updateUVAnimation(i)}copy(i){return super.copy(i),this.map=i.map,this.normalMap=i.normalMap,this.emissiveMap=i.emissiveMap,this.shadeMultiplyTexture=i.shadeMultiplyTexture,this.shadingShiftTexture=i.shadingShiftTexture,this.matcapTexture=i.matcapTexture,this.rimMultiplyTexture=i.rimMultiplyTexture,this.outlineWidthMultiplyTexture=i.outlineWidthMultiplyTexture,this.uvAnimationMaskTexture=i.uvAnimationMaskTexture,this.normalMapType=i.normalMapType,this.uvAnimationScrollXSpeedFactor=i.uvAnimationScrollXSpeedFactor,this.uvAnimationScrollYSpeedFactor=i.uvAnimationScrollYSpeedFactor,this.uvAnimationRotationSpeedFactor=i.uvAnimationRotationSpeedFactor,this.ignoreVertexColor=i.ignoreVertexColor,this.v0CompatShade=i.v0CompatShade,this.debugMode=i.debugMode,this.outlineWidthMode=i.outlineWidthMode,this.isOutline=i.isOutline,this.needsUpdate=!0,this}_updateUVAnimation(i){this.uniforms.uvAnimationScrollXOffset.value+=i*this.uvAnimationScrollXSpeedFactor,this.uniforms.uvAnimationScrollYOffset.value+=i*this.uvAnimationScrollYSpeedFactor,this.uniforms.uvAnimationRotationPhase.value+=i*this.uvAnimationRotationSpeedFactor,this.uniforms.alphaTest.value=this.alphaTest,this.uniformsNeedUpdate=!0}_uploadUniformsWorkaround(){this.uniforms.opacity.value=this.opacity,this._updateTextureMatrix(this.uniforms.map,this.uniforms.mapUvTransform),this._updateTextureMatrix(this.uniforms.normalMap,this.uniforms.normalMapUvTransform),this._updateTextureMatrix(this.uniforms.emissiveMap,this.uniforms.emissiveMapUvTransform),this._updateTextureMatrix(this.uniforms.shadeMultiplyTexture,this.uniforms.shadeMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.shadingShiftTexture,this.uniforms.shadingShiftTextureUvTransform),this._updateTextureMatrix(this.uniforms.matcapTexture,this.uniforms.matcapTextureUvTransform),this._updateTextureMatrix(this.uniforms.rimMultiplyTexture,this.uniforms.rimMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.outlineWidthMultiplyTexture,this.uniforms.outlineWidthMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.uvAnimationMaskTexture,this.uniforms.uvAnimationMaskTextureUvTransform),this.uniformsNeedUpdate=!0}_generateDefines(){const i=parseInt(Kr,10),e=this.outlineWidthMultiplyTexture!==null,t=this.map!==null||this.normalMap!==null||this.emissiveMap!==null||this.shadeMultiplyTexture!==null||this.shadingShiftTexture!==null||this.rimMultiplyTexture!==null||this.uvAnimationMaskTexture!==null;return{THREE_VRM_THREE_REVISION:i,OUTLINE:this._isOutline,MTOON_USE_UV:e||t,MTOON_UVS_VERTEX_ONLY:e&&!t,V0_COMPAT_SHADE:this._v0CompatShade,USE_SHADEMULTIPLYTEXTURE:this.shadeMultiplyTexture!==null,USE_SHADINGSHIFTTEXTURE:this.shadingShiftTexture!==null,USE_MATCAPTEXTURE:this.matcapTexture!==null,USE_RIMMULTIPLYTEXTURE:this.rimMultiplyTexture!==null,USE_OUTLINEWIDTHMULTIPLYTEXTURE:this._isOutline&&this.outlineWidthMultiplyTexture!==null,USE_UVANIMATIONMASKTEXTURE:this.uvAnimationMaskTexture!==null,IGNORE_VERTEX_COLOR:this._ignoreVertexColor===!0,DEBUG_NORMAL:this._debugMode==="normal",DEBUG_LITSHADERATE:this._debugMode==="litShadeRate",DEBUG_UV:this._debugMode==="uv",OUTLINE_WIDTH_SCREEN:this._isOutline&&this._outlineWidthMode===gm.ScreenCoordinates}}_updateTextureMatrix(i,e){i.value&&(i.value.matrixAutoUpdate&&i.value.updateMatrix(),e.value.copy(i.value.matrix))}},ZE=new Set(["1.0","1.0-beta"]),x0=class Tl{get name(){return Tl.EXTENSION_NAME}constructor(e,t={}){var n,r,s,o;this.parser=e,this.materialType=(n=t.materialType)!=null?n:YE,this.renderOrderOffset=(r=t.renderOrderOffset)!=null?r:0,this.v0CompatShade=(s=t.v0CompatShade)!=null?s:!1,this.debugMode=(o=t.debugMode)!=null?o:"none",this._mToonMaterialSet=new Set}beforeRoot(){return Yr(this,null,function*(){this._removeUnlitExtensionIfMToonExists()})}afterRoot(e){return Yr(this,null,function*(){e.userData.vrmMToonMaterials=Array.from(this._mToonMaterialSet)})}getMaterialType(e){return this._getMToonExtension(e)?this.materialType:null}extendMaterialParams(e,t){const n=this._getMToonExtension(e);return n?this._extendMaterialParams(n,t):null}loadMesh(e){return Yr(this,null,function*(){var t;const n=this.parser,s=(t=n.json.meshes)==null?void 0:t[e];if(s==null)throw new Error(`MToonMaterialLoaderPlugin: Attempt to use meshes[${e}] of glTF but the mesh doesn't exist`);const o=s.primitives,a=yield n.loadMesh(e);if(o.length===1){const l=a,c=o[0].material;c!=null&&this._setupPrimitive(l,c)}else{const l=a;for(let c=0;c<o.length;c++){const u=l.children[c],h=o[c].material;h!=null&&this._setupPrimitive(u,h)}}return a})}_removeUnlitExtensionIfMToonExists(){const n=this.parser.json.materials;n?.map((r,s)=>{var o;this._getMToonExtension(s)&&((o=r.extensions)!=null&&o.KHR_materials_unlit)&&delete r.extensions.KHR_materials_unlit})}_getMToonExtension(e){var t,n;const o=(t=this.parser.json.materials)==null?void 0:t[e];if(o==null){console.warn(`MToonMaterialLoaderPlugin: Attempt to use materials[${e}] of glTF but the material doesn't exist`);return}const a=(n=o.extensions)==null?void 0:n[Tl.EXTENSION_NAME];if(a==null)return;const l=a.specVersion;if(!ZE.has(l)){console.warn(`MToonMaterialLoaderPlugin: Unknown ${Tl.EXTENSION_NAME} specVersion "${l}"`);return}return a}_extendMaterialParams(e,t){return Yr(this,null,function*(){var n;delete t.metalness,delete t.roughness;const r=new WE(this.parser,t);r.assignPrimitive("transparentWithZWrite",e.transparentWithZWrite),r.assignColor("shadeColorFactor",e.shadeColorFactor),r.assignTexture("shadeMultiplyTexture",e.shadeMultiplyTexture,!0),r.assignPrimitive("shadingShiftFactor",e.shadingShiftFactor),r.assignTexture("shadingShiftTexture",e.shadingShiftTexture,!0),r.assignPrimitive("shadingShiftTextureScale",(n=e.shadingShiftTexture)==null?void 0:n.scale),r.assignPrimitive("shadingToonyFactor",e.shadingToonyFactor),r.assignPrimitive("giEqualizationFactor",e.giEqualizationFactor),r.assignColor("matcapFactor",e.matcapFactor),r.assignTexture("matcapTexture",e.matcapTexture,!0),r.assignColor("parametricRimColorFactor",e.parametricRimColorFactor),r.assignTexture("rimMultiplyTexture",e.rimMultiplyTexture,!0),r.assignPrimitive("rimLightingMixFactor",e.rimLightingMixFactor),r.assignPrimitive("parametricRimFresnelPowerFactor",e.parametricRimFresnelPowerFactor),r.assignPrimitive("parametricRimLiftFactor",e.parametricRimLiftFactor),r.assignPrimitive("outlineWidthMode",e.outlineWidthMode),r.assignPrimitive("outlineWidthFactor",e.outlineWidthFactor),r.assignTexture("outlineWidthMultiplyTexture",e.outlineWidthMultiplyTexture,!1),r.assignColor("outlineColorFactor",e.outlineColorFactor),r.assignPrimitive("outlineLightingMixFactor",e.outlineLightingMixFactor),r.assignTexture("uvAnimationMaskTexture",e.uvAnimationMaskTexture,!1),r.assignPrimitive("uvAnimationScrollXSpeedFactor",e.uvAnimationScrollXSpeedFactor),r.assignPrimitive("uvAnimationScrollYSpeedFactor",e.uvAnimationScrollYSpeedFactor),r.assignPrimitive("uvAnimationRotationSpeedFactor",e.uvAnimationRotationSpeedFactor),r.assignPrimitive("v0CompatShade",this.v0CompatShade),r.assignPrimitive("debugMode",this.debugMode),yield r.pending})}_setupPrimitive(e,t){const n=this._getMToonExtension(t);if(n){const r=this._parseRenderOrder(n);e.renderOrder=r+this.renderOrderOffset,this._generateOutline(e),this._addToMaterialSet(e);return}}_shouldGenerateOutline(e){return typeof e.outlineWidthMode=="string"&&e.outlineWidthMode!=="none"&&typeof e.outlineWidthFactor=="number"&&e.outlineWidthFactor>0}_generateOutline(e){const t=e.material;if(!(t instanceof Gn)||!this._shouldGenerateOutline(t))return;e.material=[t];const n=t.clone();n.name+=" (Outline)",n.isOutline=!0,n.side=yn,e.material.push(n);const r=e.geometry,s=r.index?r.index.count:r.attributes.position.count/3;r.addGroup(0,s,0),r.addGroup(0,s,1)}_addToMaterialSet(e){const t=e.material,n=new Set;Array.isArray(t)?t.forEach(r=>n.add(r)):n.add(t);for(const r of n)this._mToonMaterialSet.add(r)}_parseRenderOrder(e){var t;return(e.transparentWithZWrite?0:19)+((t=e.renderQueueOffsetNumber)!=null?t:0)}};x0.EXTENSION_NAME="VRMC_materials_mtoon";var KE=x0,JE=(i,e,t)=>new Promise((n,r)=>{var s=l=>{try{a(t.next(l))}catch(c){r(c)}},o=l=>{try{a(t.throw(l))}catch(c){r(c)}},a=l=>l.done?n(l.value):Promise.resolve(l.value).then(s,o);a((t=t.apply(i,e)).next())}),y0=class Yh{get name(){return Yh.EXTENSION_NAME}constructor(e){this.parser=e}extendMaterialParams(e,t){return JE(this,null,function*(){const n=this._getHDREmissiveMultiplierExtension(e);if(n==null)return;console.warn("VRMMaterialsHDREmissiveMultiplierLoaderPlugin: `VRMC_materials_hdr_emissiveMultiplier` is archived. Use `KHR_materials_emissive_strength` instead.");const r=n.emissiveMultiplier;t.emissiveIntensity=r})}_getHDREmissiveMultiplierExtension(e){var t,n;const o=(t=this.parser.json.materials)==null?void 0:t[e];if(o==null){console.warn(`VRMMaterialsHDREmissiveMultiplierLoaderPlugin: Attempt to use materials[${e}] of glTF but the material doesn't exist`);return}const a=(n=o.extensions)==null?void 0:n[Yh.EXTENSION_NAME];if(a!=null)return a}};y0.EXTENSION_NAME="VRMC_materials_hdr_emissiveMultiplier";var QE=y0,eA=Object.defineProperty,tA=Object.defineProperties,nA=Object.getOwnPropertyDescriptors,vm=Object.getOwnPropertySymbols,iA=Object.prototype.hasOwnProperty,rA=Object.prototype.propertyIsEnumerable,_m=(i,e,t)=>e in i?eA(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t,yi=(i,e)=>{for(var t in e||(e={}))iA.call(e,t)&&_m(i,t,e[t]);if(vm)for(var t of vm(e))rA.call(e,t)&&_m(i,t,e[t]);return i},xm=(i,e)=>tA(i,nA(e)),sA=(i,e,t)=>new Promise((n,r)=>{var s=l=>{try{a(t.next(l))}catch(c){r(c)}},o=l=>{try{a(t.throw(l))}catch(c){r(c)}},a=l=>l.done?n(l.value):Promise.resolve(l.value).then(s,o);a((t=t.apply(i,e)).next())});function Rs(i){return Math.pow(i,2.2)}var oA=class{get name(){return"VRMMaterialsV0CompatPlugin"}constructor(i){var e;this.parser=i,this._renderQueueMapTransparent=new Map,this._renderQueueMapTransparentZWrite=new Map;const t=this.parser.json;t.extensionsUsed=(e=t.extensionsUsed)!=null?e:[],t.extensionsUsed.indexOf("KHR_texture_transform")===-1&&t.extensionsUsed.push("KHR_texture_transform")}beforeRoot(){return sA(this,null,function*(){var i;const e=this.parser.json,t=(i=e.extensions)==null?void 0:i.VRM,n=t?.materialProperties;n&&(this._populateRenderQueueMap(n),n.forEach((r,s)=>{var o,a;const l=(o=e.materials)==null?void 0:o[s];if(l==null){console.warn(`VRMMaterialsV0CompatPlugin: Attempt to use materials[${s}] of glTF but the material doesn't exist`);return}if(r.shader==="VRM/MToon"){const c=this._parseV0MToonProperties(r,l);e.materials[s]=c}else if((a=r.shader)!=null&&a.startsWith("VRM/Unlit")){const c=this._parseV0UnlitProperties(r,l);e.materials[s]=c}else r.shader==="VRM_USE_GLTFSHADER"||console.warn(`VRMMaterialsV0CompatPlugin: Unknown shader: ${r.shader}`)}))})}_parseV0MToonProperties(i,e){var t,n,r,s,o,a,l,c,u,h,d,f,m,v,g,p,M,y,_,A,E,w,P,x,S,R,N,F,V,H,L,k,D,G,q,ne,ce,Me,le,ue,Y,ee,oe,fe,ge,Pe,Te,O,B,X,W,U,K,te,se;const Re=(n=(t=i.keywordMap)==null?void 0:t._ALPHABLEND_ON)!=null?n:!1,T=((r=i.floatProperties)==null?void 0:r._ZWrite)===1&&Re,b=this._v0ParseRenderQueue(i),z=(o=(s=i.keywordMap)==null?void 0:s._ALPHATEST_ON)!=null?o:!1,J=Re?"BLEND":z?"MASK":"OPAQUE",he=z?(l=(a=i.floatProperties)==null?void 0:a._Cutoff)!=null?l:.5:void 0,Ee=((u=(c=i.floatProperties)==null?void 0:c._CullMode)!=null?u:2)===0,ve=this._portTextureTransform(i),ke=((d=(h=i.vectorProperties)==null?void 0:h._Color)!=null?d:[1,1,1,1]).map((re,ae)=>ae===3?re:Rs(re)),Ne=(f=i.textureProperties)==null?void 0:f._MainTex,_e=Ne!=null?{index:Ne,extensions:yi({},ve)}:void 0,Ie=(v=(m=i.floatProperties)==null?void 0:m._BumpScale)!=null?v:1,Qe=(g=i.textureProperties)==null?void 0:g._BumpMap,$e=Qe!=null?{index:Qe,scale:Ie,extensions:yi({},ve)}:void 0,Le=((M=(p=i.vectorProperties)==null?void 0:p._EmissionColor)!=null?M:[0,0,0,1]).map(Rs),ot=(y=i.textureProperties)==null?void 0:y._EmissionMap,j=ot!=null?{index:ot,extensions:yi({},ve)}:void 0,ye=((A=(_=i.vectorProperties)==null?void 0:_._ShadeColor)!=null?A:[.97,.81,.86,1]).map(Rs),Ce=(E=i.textureProperties)==null?void 0:E._ShadeTexture,Ve=Ce!=null?{index:Ce,extensions:yi({},ve)}:void 0;let xe=(P=(w=i.floatProperties)==null?void 0:w._ShadeShift)!=null?P:0,de=(S=(x=i.floatProperties)==null?void 0:x._ShadeToony)!=null?S:.9;de=bt.lerp(de,1,.5+.5*xe),xe=-xe-(1-de);const We=(N=(R=i.floatProperties)==null?void 0:R._IndirectLightIntensity)!=null?N:.1,lt=We?1-We:void 0,Et=(F=i.textureProperties)==null?void 0:F._SphereAdd,$=Et!=null?[1,1,1]:void 0,pe=Et!=null?{index:Et}:void 0,be=(H=(V=i.floatProperties)==null?void 0:V._RimLightingMix)!=null?H:0,we=(L=i.textureProperties)==null?void 0:L._RimTexture,Se=we!=null?{index:we,extensions:yi({},ve)}:void 0,Ze=((D=(k=i.vectorProperties)==null?void 0:k._RimColor)!=null?D:[0,0,0,1]).map(Rs),tt=(q=(G=i.floatProperties)==null?void 0:G._RimFresnelPower)!=null?q:1,Ge=(ce=(ne=i.floatProperties)==null?void 0:ne._RimLift)!=null?ce:0,ht=["none","worldCoordinates","screenCoordinates"][(le=(Me=i.floatProperties)==null?void 0:Me._OutlineWidthMode)!=null?le:0];let St=(Y=(ue=i.floatProperties)==null?void 0:ue._OutlineWidth)!=null?Y:0;St=.01*St;const At=(ee=i.textureProperties)==null?void 0:ee._OutlineWidthTexture,sn=At!=null?{index:At,extensions:yi({},ve)}:void 0,ai=((fe=(oe=i.vectorProperties)==null?void 0:oe._OutlineColor)!=null?fe:[0,0,0]).map(Rs),_o=((Pe=(ge=i.floatProperties)==null?void 0:ge._OutlineColorMode)!=null?Pe:0)===1?(O=(Te=i.floatProperties)==null?void 0:Te._OutlineLightingMix)!=null?O:1:0,rr=(B=i.textureProperties)==null?void 0:B._UvAnimMaskTexture,xo=rr!=null?{index:rr,extensions:yi({},ve)}:void 0,$n=(W=(X=i.floatProperties)==null?void 0:X._UvAnimScrollX)!=null?W:0;let Oi=(K=(U=i.floatProperties)==null?void 0:U._UvAnimScrollY)!=null?K:0;Oi!=null&&(Oi=-Oi);const I=(se=(te=i.floatProperties)==null?void 0:te._UvAnimRotation)!=null?se:0,Z={specVersion:"1.0",transparentWithZWrite:T,renderQueueOffsetNumber:b,shadeColorFactor:ye,shadeMultiplyTexture:Ve,shadingShiftFactor:xe,shadingToonyFactor:de,giEqualizationFactor:lt,matcapFactor:$,matcapTexture:pe,rimLightingMixFactor:be,rimMultiplyTexture:Se,parametricRimColorFactor:Ze,parametricRimFresnelPowerFactor:tt,parametricRimLiftFactor:Ge,outlineWidthMode:ht,outlineWidthFactor:St,outlineWidthMultiplyTexture:sn,outlineColorFactor:ai,outlineLightingMixFactor:_o,uvAnimationMaskTexture:xo,uvAnimationScrollXSpeedFactor:$n,uvAnimationScrollYSpeedFactor:Oi,uvAnimationRotationSpeedFactor:I};return xm(yi({},e),{pbrMetallicRoughness:{baseColorFactor:ke,baseColorTexture:_e},normalTexture:$e,emissiveTexture:j,emissiveFactor:Le,alphaMode:J,alphaCutoff:he,doubleSided:Ee,extensions:{VRMC_materials_mtoon:Z}})}_parseV0UnlitProperties(i,e){var t,n,r,s,o;const a=i.shader==="VRM/UnlitTransparentZWrite",l=i.shader==="VRM/UnlitTransparent"||a,c=this._v0ParseRenderQueue(i),u=i.shader==="VRM/UnlitCutout",h=l?"BLEND":u?"MASK":"OPAQUE",d=u?(n=(t=i.floatProperties)==null?void 0:t._Cutoff)!=null?n:.5:void 0,f=this._portTextureTransform(i),m=((s=(r=i.vectorProperties)==null?void 0:r._Color)!=null?s:[1,1,1,1]).map(Rs),v=(o=i.textureProperties)==null?void 0:o._MainTex,g=v!=null?{index:v,extensions:yi({},f)}:void 0,p={specVersion:"1.0",transparentWithZWrite:a,renderQueueOffsetNumber:c,shadeColorFactor:m,shadeMultiplyTexture:g};return xm(yi({},e),{pbrMetallicRoughness:{baseColorFactor:m,baseColorTexture:g},alphaMode:h,alphaCutoff:d,extensions:{VRMC_materials_mtoon:p}})}_portTextureTransform(i){var e,t,n,r,s;const o=(e=i.vectorProperties)==null?void 0:e._MainTex;if(o==null)return{};const a=[(t=o?.[0])!=null?t:0,(n=o?.[1])!=null?n:0],l=[(r=o?.[2])!=null?r:1,(s=o?.[3])!=null?s:1];return a[1]=1-l[1]-a[1],{KHR_texture_transform:{offset:a,scale:l}}}_v0ParseRenderQueue(i){var e,t;const n=i.shader==="VRM/UnlitTransparentZWrite",r=((e=i.keywordMap)==null?void 0:e._ALPHABLEND_ON)!=null||i.shader==="VRM/UnlitTransparent"||n,s=((t=i.floatProperties)==null?void 0:t._ZWrite)===1||n;let o=0;if(r){const a=i.renderQueue;a!=null&&(s?o=this._renderQueueMapTransparentZWrite.get(a):o=this._renderQueueMapTransparent.get(a))}return o}_populateRenderQueueMap(i){const e=new Set,t=new Set;i.forEach(n=>{var r,s;const o=n.shader==="VRM/UnlitTransparentZWrite",a=((r=n.keywordMap)==null?void 0:r._ALPHABLEND_ON)!=null||n.shader==="VRM/UnlitTransparent"||o,l=((s=n.floatProperties)==null?void 0:s._ZWrite)===1||o;if(a){const c=n.renderQueue;c!=null&&(l?t.add(c):e.add(c))}}),e.size>10&&console.warn(`VRMMaterialsV0CompatPlugin: This VRM uses ${e.size} render queues for Transparent materials while VRM 1.0 only supports up to 10 render queues. The model might not be rendered correctly.`),t.size>10&&console.warn(`VRMMaterialsV0CompatPlugin: This VRM uses ${t.size} render queues for TransparentZWrite materials while VRM 1.0 only supports up to 10 render queues. The model might not be rendered correctly.`),Array.from(e).sort().forEach((n,r)=>{const s=Math.min(Math.max(r-e.size+1,-9),0);this._renderQueueMapTransparent.set(n,s)}),Array.from(t).sort().forEach((n,r)=>{const s=Math.min(Math.max(r,0),9);this._renderQueueMapTransparentZWrite.set(n,s)})}},ym=(i,e,t)=>new Promise((n,r)=>{var s=l=>{try{a(t.next(l))}catch(c){r(c)}},o=l=>{try{a(t.throw(l))}catch(c){r(c)}},a=l=>l.done?n(l.value):Promise.resolve(l.value).then(s,o);a((t=t.apply(i,e)).next())}),mr=new C,Eu=class extends Fe{constructor(i){super(),this._attrPosition=new Ct(new Float32Array([0,0,0,0,0,0]),3),this._attrPosition.setUsage(Ch);const e=new gt;e.setAttribute("position",this._attrPosition);const t=new Pr({color:16711935,depthTest:!1,depthWrite:!1});this._line=new xa(e,t),this.add(this._line),this.constraint=i}updateMatrixWorld(i){mr.setFromMatrixPosition(this.constraint.destination.matrixWorld),this._attrPosition.setXYZ(0,mr.x,mr.y,mr.z),this.constraint.source&&mr.setFromMatrixPosition(this.constraint.source.matrixWorld),this._attrPosition.setXYZ(1,mr.x,mr.y,mr.z),this._attrPosition.needsUpdate=!0,super.updateMatrixWorld(i)}};function Mm(i,e){return e.set(i.elements[12],i.elements[13],i.elements[14])}var aA=new C,lA=new C;function cA(i,e){return i.decompose(aA,e,lA),e}function Ql(i){return i.invert?i.invert():i.inverse(),i}var kd=class{constructor(i,e){this.destination=i,this.source=e,this.weight=1}},uA=new C,hA=new C,dA=new C,fA=new Je,pA=new Je,mA=new Je,gA=class extends kd{get aimAxis(){return this._aimAxis}set aimAxis(i){this._aimAxis=i,this._v3AimAxis.set(i==="PositiveX"?1:i==="NegativeX"?-1:0,i==="PositiveY"?1:i==="NegativeY"?-1:0,i==="PositiveZ"?1:i==="NegativeZ"?-1:0)}get dependencies(){const i=new Set([this.source]);return this.destination.parent&&i.add(this.destination.parent),i}constructor(i,e){super(i,e),this._aimAxis="PositiveX",this._v3AimAxis=new C(1,0,0),this._dstRestQuat=new Je}setInitState(){this._dstRestQuat.copy(this.destination.quaternion)}update(){this.destination.updateWorldMatrix(!0,!1),this.source.updateWorldMatrix(!0,!1);const i=fA.identity(),e=pA.identity();this.destination.parent&&(cA(this.destination.parent.matrixWorld,i),Ql(e.copy(i)));const t=uA.copy(this._v3AimAxis).applyQuaternion(this._dstRestQuat).applyQuaternion(i),n=Mm(this.source.matrixWorld,hA).sub(Mm(this.destination.matrixWorld,dA)).normalize(),r=mA.setFromUnitVectors(t,n).premultiply(e).multiply(i).multiply(this._dstRestQuat);this.destination.quaternion.copy(this._dstRestQuat).slerp(r,this.weight)}};function vA(i,e){const t=[i];let n=i.parent;for(;n!==null;)t.unshift(n),n=n.parent;t.forEach(r=>{e(r)})}var _A=class{constructor(){this._constraints=new Set,this._objectConstraintsMap=new Map}get constraints(){return this._constraints}addConstraint(i){this._constraints.add(i);let e=this._objectConstraintsMap.get(i.destination);e==null&&(e=new Set,this._objectConstraintsMap.set(i.destination,e)),e.add(i)}deleteConstraint(i){this._constraints.delete(i),this._objectConstraintsMap.get(i.destination).delete(i)}setInitState(){const i=new Set,e=new Set;for(const t of this._constraints)this._processConstraint(t,i,e,n=>n.setInitState())}update(){const i=new Set,e=new Set;for(const t of this._constraints)this._processConstraint(t,i,e,n=>n.update())}_processConstraint(i,e,t,n){if(t.has(i))return;if(e.has(i))throw new Error("VRMNodeConstraintManager: Circular dependency detected while updating constraints");e.add(i);const r=i.dependencies;for(const s of r)vA(s,o=>{const a=this._objectConstraintsMap.get(o);if(a)for(const l of a)this._processConstraint(l,e,t,n)});n(i),t.add(i)}},xA=new Je,yA=new Je,MA=class extends kd{get dependencies(){return new Set([this.source])}constructor(i,e){super(i,e),this._dstRestQuat=new Je,this._invSrcRestQuat=new Je}setInitState(){this._dstRestQuat.copy(this.destination.quaternion),Ql(this._invSrcRestQuat.copy(this.source.quaternion))}update(){const i=xA.copy(this._invSrcRestQuat).multiply(this.source.quaternion),e=yA.copy(this._dstRestQuat).multiply(i);this.destination.quaternion.copy(this._dstRestQuat).slerp(e,this.weight)}},SA=new C,wA=new Je,bA=new Je,TA=class extends kd{get rollAxis(){return this._rollAxis}set rollAxis(i){this._rollAxis=i,this._v3RollAxis.set(i==="X"?1:0,i==="Y"?1:0,i==="Z"?1:0)}get dependencies(){return new Set([this.source])}constructor(i,e){super(i,e),this._rollAxis="X",this._v3RollAxis=new C(1,0,0),this._dstRestQuat=new Je,this._invDstRestQuat=new Je,this._invSrcRestQuatMulDstRestQuat=new Je}setInitState(){this._dstRestQuat.copy(this.destination.quaternion),Ql(this._invDstRestQuat.copy(this._dstRestQuat)),Ql(this._invSrcRestQuatMulDstRestQuat.copy(this.source.quaternion)).multiply(this._dstRestQuat)}update(){const i=wA.copy(this._invDstRestQuat).multiply(this.source.quaternion).multiply(this._invSrcRestQuatMulDstRestQuat),e=SA.copy(this._v3RollAxis).applyQuaternion(i),n=bA.setFromUnitVectors(e,this._v3RollAxis).premultiply(this._dstRestQuat).multiply(i);this.destination.quaternion.copy(this._dstRestQuat).slerp(n,this.weight)}},EA=new Set(["1.0","1.0-beta"]),M0=class Xo{get name(){return Xo.EXTENSION_NAME}constructor(e,t){this.parser=e,this.helperRoot=t?.helperRoot}afterRoot(e){return ym(this,null,function*(){e.userData.vrmNodeConstraintManager=yield this._import(e)})}_import(e){return ym(this,null,function*(){var t;const n=this.parser.json;if(!(((t=n.extensionsUsed)==null?void 0:t.indexOf(Xo.EXTENSION_NAME))!==-1))return null;const s=new _A,o=yield this.parser.getDependencies("node");return o.forEach((a,l)=>{var c;const u=n.nodes[l],h=(c=u?.extensions)==null?void 0:c[Xo.EXTENSION_NAME];if(h==null)return;const d=h.specVersion;if(!EA.has(d)){console.warn(`VRMNodeConstraintLoaderPlugin: Unknown ${Xo.EXTENSION_NAME} specVersion "${d}"`);return}const f=h.constraint;if(f.roll!=null){const m=this._importRollConstraint(a,o,f.roll);s.addConstraint(m)}else if(f.aim!=null){const m=this._importAimConstraint(a,o,f.aim);s.addConstraint(m)}else if(f.rotation!=null){const m=this._importRotationConstraint(a,o,f.rotation);s.addConstraint(m)}}),e.scene.updateMatrixWorld(),s.setInitState(),s})}_importRollConstraint(e,t,n){const{source:r,rollAxis:s,weight:o}=n,a=t[r],l=new TA(e,a);if(s!=null&&(l.rollAxis=s),o!=null&&(l.weight=o),this.helperRoot){const c=new Eu(l);this.helperRoot.add(c)}return l}_importAimConstraint(e,t,n){const{source:r,aimAxis:s,weight:o}=n,a=t[r],l=new gA(e,a);if(s!=null&&(l.aimAxis=s),o!=null&&(l.weight=o),this.helperRoot){const c=new Eu(l);this.helperRoot.add(c)}return l}_importRotationConstraint(e,t,n){const{source:r,weight:s}=n,o=t[r],a=new MA(e,o);if(s!=null&&(a.weight=s),this.helperRoot){const l=new Eu(a);this.helperRoot.add(l)}return a}};M0.EXTENSION_NAME="VRMC_node_constraint";var AA=M0,dl=(i,e,t)=>new Promise((n,r)=>{var s=l=>{try{a(t.next(l))}catch(c){r(c)}},o=l=>{try{a(t.throw(l))}catch(c){r(c)}},a=l=>l.done?n(l.value):Promise.resolve(l.value).then(s,o);a((t=t.apply(i,e)).next())}),zd=class{},Au=new C,Vr=new C,S0=class extends zd{get type(){return"capsule"}constructor(i){var e,t,n,r;super(),this.offset=(e=i?.offset)!=null?e:new C(0,0,0),this.tail=(t=i?.tail)!=null?t:new C(0,0,0),this.radius=(n=i?.radius)!=null?n:0,this.inside=(r=i?.inside)!=null?r:!1}calculateCollision(i,e,t,n){Au.setFromMatrixPosition(i),Vr.subVectors(this.tail,this.offset).applyMatrix4(i),Vr.sub(Au);const r=Vr.lengthSq();n.copy(e).sub(Au);const s=Vr.dot(n);s<=0||(r<=s||Vr.multiplyScalar(s/r),n.sub(Vr));const o=n.length(),a=this.inside?this.radius-t-o:o-t-this.radius;return a<0&&(n.multiplyScalar(1/o),this.inside&&n.negate()),a}},Ru=new C,Sm=new st,w0=class extends zd{get type(){return"plane"}constructor(i){var e,t;super(),this.offset=(e=i?.offset)!=null?e:new C(0,0,0),this.normal=(t=i?.normal)!=null?t:new C(0,0,1)}calculateCollision(i,e,t,n){n.setFromMatrixPosition(i),n.negate().add(e),Sm.getNormalMatrix(i),Ru.copy(this.normal).applyNormalMatrix(Sm).normalize();const r=n.dot(Ru)-t;return n.copy(Ru),r}},RA=new C,b0=class extends zd{get type(){return"sphere"}constructor(i){var e,t,n;super(),this.offset=(e=i?.offset)!=null?e:new C(0,0,0),this.radius=(t=i?.radius)!=null?t:0,this.inside=(n=i?.inside)!=null?n:!1}calculateCollision(i,e,t,n){n.subVectors(e,RA.setFromMatrixPosition(i));const r=n.length(),s=this.inside?this.radius-t-r:r-t-this.radius;return s<0&&(n.multiplyScalar(1/r),this.inside&&n.negate()),s}},Mi=new C,CA=class extends gt{constructor(i){super(),this.worldScale=1,this._currentRadius=0,this._currentOffset=new C,this._currentTail=new C,this._shape=i,this._attrPos=new Ct(new Float32Array(396),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Ct(new Uint16Array(264),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let i=!1;const e=this._shape.radius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,i=!0),this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),i=!0);const t=Mi.copy(this._shape.tail).divideScalar(this.worldScale);this._currentTail.distanceToSquared(t)>1e-10&&(this._currentTail.copy(t),i=!0),i&&this._buildPosition()}_buildPosition(){Mi.copy(this._currentTail).sub(this._currentOffset);const i=Mi.length()/this._currentRadius;for(let n=0;n<=16;n++){const r=n/16*Math.PI;this._attrPos.setXYZ(n,-Math.sin(r),-Math.cos(r),0),this._attrPos.setXYZ(17+n,i+Math.sin(r),Math.cos(r),0),this._attrPos.setXYZ(34+n,-Math.sin(r),0,-Math.cos(r)),this._attrPos.setXYZ(51+n,i+Math.sin(r),0,Math.cos(r))}for(let n=0;n<32;n++){const r=n/16*Math.PI;this._attrPos.setXYZ(68+n,0,Math.sin(r),Math.cos(r)),this._attrPos.setXYZ(100+n,i,Math.sin(r),Math.cos(r))}const e=Math.atan2(Mi.y,Math.sqrt(Mi.x*Mi.x+Mi.z*Mi.z)),t=-Math.atan2(Mi.z,Mi.x);this.rotateZ(e),this.rotateY(t),this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let i=0;i<34;i++){const e=(i+1)%34;this._attrIndex.setXY(i*2,i,e),this._attrIndex.setXY(68+i*2,34+i,34+e)}for(let i=0;i<32;i++){const e=(i+1)%32;this._attrIndex.setXY(136+i*2,68+i,68+e),this._attrIndex.setXY(200+i*2,100+i,100+e)}this._attrIndex.needsUpdate=!0}},PA=class extends gt{constructor(i){super(),this.worldScale=1,this._currentOffset=new C,this._currentNormal=new C,this._shape=i,this._attrPos=new Ct(new Float32Array(18),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Ct(new Uint16Array(10),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let i=!1;this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),i=!0),this._currentNormal.equals(this._shape.normal)||(this._currentNormal.copy(this._shape.normal),i=!0),i&&this._buildPosition()}_buildPosition(){this._attrPos.setXYZ(0,-.5,-.5,0),this._attrPos.setXYZ(1,.5,-.5,0),this._attrPos.setXYZ(2,.5,.5,0),this._attrPos.setXYZ(3,-.5,.5,0),this._attrPos.setXYZ(4,0,0,0),this._attrPos.setXYZ(5,0,0,.25),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this.lookAt(this._currentNormal),this._attrPos.needsUpdate=!0}_buildIndex(){this._attrIndex.setXY(0,0,1),this._attrIndex.setXY(2,1,2),this._attrIndex.setXY(4,2,3),this._attrIndex.setXY(6,3,0),this._attrIndex.setXY(8,4,5),this._attrIndex.needsUpdate=!0}},IA=class extends gt{constructor(i){super(),this.worldScale=1,this._currentRadius=0,this._currentOffset=new C,this._shape=i,this._attrPos=new Ct(new Float32Array(288),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Ct(new Uint16Array(192),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let i=!1;const e=this._shape.radius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,i=!0),this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),i=!0),i&&this._buildPosition()}_buildPosition(){for(let i=0;i<32;i++){const e=i/16*Math.PI;this._attrPos.setXYZ(i,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+i,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+i,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let i=0;i<32;i++){const e=(i+1)%32;this._attrIndex.setXY(i*2,i,e),this._attrIndex.setXY(64+i*2,32+i,32+e),this._attrIndex.setXY(128+i*2,64+i,64+e)}this._attrIndex.needsUpdate=!0}},LA=new C,Cu=class extends Fe{constructor(i){if(super(),this.matrixAutoUpdate=!1,this.collider=i,this.collider.shape instanceof b0)this._geometry=new IA(this.collider.shape);else if(this.collider.shape instanceof S0)this._geometry=new CA(this.collider.shape);else if(this.collider.shape instanceof w0)this._geometry=new PA(this.collider.shape);else throw new Error("VRMSpringBoneColliderHelper: Unknown collider shape type detected");const e=new Pr({color:16711935,depthTest:!1,depthWrite:!1});this._line=new ya(this._geometry,e),this.add(this._line)}dispose(){this._geometry.dispose()}updateMatrixWorld(i){this.collider.updateWorldMatrix(!0,!1),this.matrix.copy(this.collider.matrixWorld);const e=this.matrix.elements;this._geometry.worldScale=LA.set(e[0],e[1],e[2]).length(),this._geometry.update(),super.updateMatrixWorld(i)}},DA=class extends gt{constructor(i){super(),this.worldScale=1,this._currentRadius=0,this._currentTail=new C,this._springBone=i,this._attrPos=new Ct(new Float32Array(294),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Ct(new Uint16Array(194),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let i=!1;const e=this._springBone.settings.hitRadius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,i=!0),this._currentTail.equals(this._springBone.initialLocalChildPosition)||(this._currentTail.copy(this._springBone.initialLocalChildPosition),i=!0),i&&this._buildPosition()}_buildPosition(){for(let i=0;i<32;i++){const e=i/16*Math.PI;this._attrPos.setXYZ(i,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+i,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+i,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.setXYZ(96,0,0,0),this._attrPos.setXYZ(97,this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let i=0;i<32;i++){const e=(i+1)%32;this._attrIndex.setXY(i*2,i,e),this._attrIndex.setXY(64+i*2,32+i,32+e),this._attrIndex.setXY(128+i*2,64+i,64+e)}this._attrIndex.setXY(192,96,97),this._attrIndex.needsUpdate=!0}},NA=new C,UA=class extends Fe{constructor(i){super(),this.matrixAutoUpdate=!1,this.springBone=i,this._geometry=new DA(this.springBone);const e=new Pr({color:16776960,depthTest:!1,depthWrite:!1});this._line=new ya(this._geometry,e),this.add(this._line)}dispose(){this._geometry.dispose()}updateMatrixWorld(i){this.springBone.bone.updateWorldMatrix(!0,!1),this.matrix.copy(this.springBone.bone.matrixWorld);const e=this.matrix.elements;this._geometry.worldScale=NA.set(e[0],e[1],e[2]).length(),this._geometry.update(),super.updateMatrixWorld(i)}},Pu=class extends Rt{constructor(i){super(),this.colliderMatrix=new Ye,this.shape=i}updateWorldMatrix(i,e){super.updateWorldMatrix(i,e),OA(this.colliderMatrix,this.matrixWorld,this.shape.offset)}};function OA(i,e,t){const n=e.elements;i.copy(e),t&&(i.elements[12]=n[0]*t.x+n[4]*t.y+n[8]*t.z+n[12],i.elements[13]=n[1]*t.x+n[5]*t.y+n[9]*t.z+n[13],i.elements[14]=n[2]*t.x+n[6]*t.y+n[10]*t.z+n[14])}var FA=new Ye;function BA(i){return i.invert?i.invert():i.getInverse(FA.copy(i)),i}var kA=class{constructor(i){this._inverseCache=new Ye,this._shouldUpdateInverse=!0,this.matrix=i;const e={set:(t,n,r)=>(this._shouldUpdateInverse=!0,t[n]=r,!0)};this._originalElements=i.elements,i.elements=new Proxy(i.elements,e)}get inverse(){return this._shouldUpdateInverse&&(BA(this._inverseCache.copy(this.matrix)),this._shouldUpdateInverse=!1),this._inverseCache}revert(){this.matrix.elements=this._originalElements}},Iu=new Ye,Cs=new C,Oo=new C,Fo=new C,Bo=new C,zA=new Ye,VA=class{constructor(i,e,t={},n=[]){this._currentTail=new C,this._prevTail=new C,this._boneAxis=new C,this._worldSpaceBoneLength=0,this._center=null,this._initialLocalMatrix=new Ye,this._initialLocalRotation=new Je,this._initialLocalChildPosition=new C;var r,s,o,a,l,c;this.bone=i,this.bone.matrixAutoUpdate=!1,this.child=e,this.settings={hitRadius:(r=t.hitRadius)!=null?r:0,stiffness:(s=t.stiffness)!=null?s:1,gravityPower:(o=t.gravityPower)!=null?o:0,gravityDir:(l=(a=t.gravityDir)==null?void 0:a.clone())!=null?l:new C(0,-1,0),dragForce:(c=t.dragForce)!=null?c:.4},this.colliderGroups=n}get dependencies(){const i=new Set,e=this.bone.parent;e&&i.add(e);for(let t=0;t<this.colliderGroups.length;t++)for(let n=0;n<this.colliderGroups[t].colliders.length;n++)i.add(this.colliderGroups[t].colliders[n]);return i}get center(){return this._center}set center(i){var e;(e=this._center)!=null&&e.userData.inverseCacheProxy&&(this._center.userData.inverseCacheProxy.revert(),delete this._center.userData.inverseCacheProxy),this._center=i,this._center&&(this._center.userData.inverseCacheProxy||(this._center.userData.inverseCacheProxy=new kA(this._center.matrixWorld)))}get initialLocalChildPosition(){return this._initialLocalChildPosition}get _parentMatrixWorld(){return this.bone.parent?this.bone.parent.matrixWorld:Iu}setInitState(){this._initialLocalMatrix.copy(this.bone.matrix),this._initialLocalRotation.copy(this.bone.quaternion),this.child?this._initialLocalChildPosition.copy(this.child.position):this._initialLocalChildPosition.copy(this.bone.position).normalize().multiplyScalar(.07);const i=this._getMatrixWorldToCenter();this.bone.localToWorld(this._currentTail.copy(this._initialLocalChildPosition)).applyMatrix4(i),this._prevTail.copy(this._currentTail),this._boneAxis.copy(this._initialLocalChildPosition).normalize()}reset(){this.bone.quaternion.copy(this._initialLocalRotation),this.bone.updateMatrix(),this.bone.matrixWorld.multiplyMatrices(this._parentMatrixWorld,this.bone.matrix);const i=this._getMatrixWorldToCenter();this.bone.localToWorld(this._currentTail.copy(this._initialLocalChildPosition)).applyMatrix4(i),this._prevTail.copy(this._currentTail)}update(i){if(i<=0)return;this._calcWorldSpaceBoneLength();const e=Oo.copy(this._boneAxis).transformDirection(this._initialLocalMatrix).transformDirection(this._parentMatrixWorld);Bo.copy(this._currentTail).add(Cs.subVectors(this._currentTail,this._prevTail).multiplyScalar(1-this.settings.dragForce)).applyMatrix4(this._getMatrixCenterToWorld()).addScaledVector(e,this.settings.stiffness*i).addScaledVector(this.settings.gravityDir,this.settings.gravityPower*i),Fo.setFromMatrixPosition(this.bone.matrixWorld),Bo.sub(Fo).normalize().multiplyScalar(this._worldSpaceBoneLength).add(Fo),this._collision(Bo),this._prevTail.copy(this._currentTail),this._currentTail.copy(Bo).applyMatrix4(this._getMatrixWorldToCenter());const t=zA.multiplyMatrices(this._parentMatrixWorld,this._initialLocalMatrix).invert();this.bone.quaternion.setFromUnitVectors(this._boneAxis,Cs.copy(Bo).applyMatrix4(t).normalize()).premultiply(this._initialLocalRotation),this.bone.updateMatrix(),this.bone.matrixWorld.multiplyMatrices(this._parentMatrixWorld,this.bone.matrix)}_collision(i){for(let e=0;e<this.colliderGroups.length;e++)for(let t=0;t<this.colliderGroups[e].colliders.length;t++){const n=this.colliderGroups[e].colliders[t],r=n.shape.calculateCollision(n.colliderMatrix,i,this.settings.hitRadius,Cs);if(r<0){i.addScaledVector(Cs,-r),i.sub(Fo);const s=i.length();i.multiplyScalar(this._worldSpaceBoneLength/s).add(Fo)}}}_calcWorldSpaceBoneLength(){Cs.setFromMatrixPosition(this.bone.matrixWorld),this.child?Oo.setFromMatrixPosition(this.child.matrixWorld):(Oo.copy(this._initialLocalChildPosition),Oo.applyMatrix4(this.bone.matrixWorld)),this._worldSpaceBoneLength=Cs.sub(Oo).length()}_getMatrixCenterToWorld(){return this._center?this._center.matrixWorld:Iu}_getMatrixWorldToCenter(){return this._center?this._center.userData.inverseCacheProxy.inverse:Iu}};function HA(i,e){const t=[];let n=i;for(;n!==null;)t.unshift(n),n=n.parent;t.forEach(r=>{e(r)})}function Zh(i,e){i.children.forEach(t=>{e(t)||Zh(t,e)})}function GA(i){var e;const t=new Map;for(const n of i){let r=n;do{const s=((e=t.get(r))!=null?e:0)+1;if(s===i.size)return r;t.set(r,s),r=r.parent}while(r!==null)}return null}var wm=class{constructor(){this._joints=new Set,this._sortedJoints=[],this._hasWarnedCircularDependency=!1,this._ancestors=[],this._objectSpringBonesMap=new Map,this._isSortedJointsDirty=!1,this._relevantChildrenUpdated=this._relevantChildrenUpdated.bind(this)}get joints(){return this._joints}get springBones(){return console.warn("VRMSpringBoneManager: springBones is deprecated. use joints instead."),this._joints}get colliderGroups(){const i=new Set;return this._joints.forEach(e=>{e.colliderGroups.forEach(t=>{i.add(t)})}),Array.from(i)}get colliders(){const i=new Set;return this.colliderGroups.forEach(e=>{e.colliders.forEach(t=>{i.add(t)})}),Array.from(i)}addJoint(i){this._joints.add(i);let e=this._objectSpringBonesMap.get(i.bone);e==null&&(e=new Set,this._objectSpringBonesMap.set(i.bone,e)),e.add(i),this._isSortedJointsDirty=!0}addSpringBone(i){console.warn("VRMSpringBoneManager: addSpringBone() is deprecated. use addJoint() instead."),this.addJoint(i)}deleteJoint(i){this._joints.delete(i),this._objectSpringBonesMap.get(i.bone).delete(i),this._isSortedJointsDirty=!0}deleteSpringBone(i){console.warn("VRMSpringBoneManager: deleteSpringBone() is deprecated. use deleteJoint() instead."),this.deleteJoint(i)}setInitState(){this._sortJoints();for(let i=0;i<this._sortedJoints.length;i++){const e=this._sortedJoints[i];e.bone.updateMatrix(),e.bone.updateWorldMatrix(!1,!1),e.setInitState()}}reset(){this._sortJoints();for(let i=0;i<this._sortedJoints.length;i++){const e=this._sortedJoints[i];e.bone.updateMatrix(),e.bone.updateWorldMatrix(!1,!1),e.reset()}}update(i){this._sortJoints();for(let e=0;e<this._ancestors.length;e++)this._ancestors[e].updateWorldMatrix(e===0,!1);for(let e=0;e<this._sortedJoints.length;e++){const t=this._sortedJoints[e];t.bone.updateMatrix(),t.bone.updateWorldMatrix(!1,!1),t.update(i),Zh(t.bone,this._relevantChildrenUpdated)}}_sortJoints(){if(!this._isSortedJointsDirty)return;const i=[],e=new Set,t=new Set,n=new Set;for(const s of this._joints)this._insertJointSort(s,e,t,i,n);this._sortedJoints=i;const r=GA(n);this._ancestors=[],r&&(this._ancestors.push(r),Zh(r,s=>{var o,a;return((a=(o=this._objectSpringBonesMap.get(s))==null?void 0:o.size)!=null?a:0)>0?!0:(this._ancestors.push(s),!1)})),this._isSortedJointsDirty=!1}_insertJointSort(i,e,t,n,r){if(t.has(i))return;if(e.has(i)){this._hasWarnedCircularDependency||(console.warn("VRMSpringBoneManager: Circular dependency detected"),this._hasWarnedCircularDependency=!0);return}e.add(i);const s=i.dependencies;for(const o of s){let a=!1,l=null;HA(o,c=>{const u=this._objectSpringBonesMap.get(c);if(u)for(const h of u)a=!0,this._insertJointSort(h,e,t,n,r);else a||(l=c)}),l&&r.add(l)}n.push(i),t.add(i)}_relevantChildrenUpdated(i){var e,t;return((t=(e=this._objectSpringBonesMap.get(i))==null?void 0:e.size)!=null?t:0)>0?!0:(i.updateWorldMatrix(!1,!1),!1)}},bm="VRMC_springBone_extended_collider",WA=new Set(["1.0","1.0-beta"]),XA=new Set(["1.0"]),T0=class Is{get name(){return Is.EXTENSION_NAME}constructor(e,t){var n;this.parser=e,this.jointHelperRoot=t?.jointHelperRoot,this.colliderHelperRoot=t?.colliderHelperRoot,this.useExtendedColliders=(n=t?.useExtendedColliders)!=null?n:!0}afterRoot(e){return dl(this,null,function*(){e.userData.vrmSpringBoneManager=yield this._import(e)})}_import(e){return dl(this,null,function*(){const t=yield this._v1Import(e);if(t!=null)return t;const n=yield this._v0Import(e);return n??null})}_v1Import(e){return dl(this,null,function*(){var t,n,r,s,o;const a=e.parser.json;if(!(((t=a.extensionsUsed)==null?void 0:t.indexOf(Is.EXTENSION_NAME))!==-1))return null;const c=new wm,u=yield e.parser.getDependencies("node"),h=(n=a.extensions)==null?void 0:n[Is.EXTENSION_NAME];if(!h)return null;const d=h.specVersion;if(!WA.has(d))return console.warn(`VRMSpringBoneLoaderPlugin: Unknown ${Is.EXTENSION_NAME} specVersion "${d}"`),null;const f=(r=h.colliders)==null?void 0:r.map((v,g)=>{var p,M,y,_,A,E,w,P,x,S,R,N,F,V,H;const L=u[v.node];if(L==null)return console.warn(`VRMSpringBoneLoaderPlugin: The collider #${g} attempted to use the node #${v.node} but not found`),null;const k=v.shape,D=(p=v.extensions)==null?void 0:p[bm];if(this.useExtendedColliders&&D!=null){const G=D.specVersion;if(!XA.has(G))console.warn(`VRMSpringBoneLoaderPlugin: Unknown ${bm} specVersion "${G}". Fallbacking to the ${Is.EXTENSION_NAME} definition`);else{const q=D.shape;if(q.sphere)return this._importSphereCollider(L,{offset:new C().fromArray((M=q.sphere.offset)!=null?M:[0,0,0]),radius:(y=q.sphere.radius)!=null?y:0,inside:(_=q.sphere.inside)!=null?_:!1});if(q.capsule)return this._importCapsuleCollider(L,{offset:new C().fromArray((A=q.capsule.offset)!=null?A:[0,0,0]),radius:(E=q.capsule.radius)!=null?E:0,tail:new C().fromArray((w=q.capsule.tail)!=null?w:[0,0,0]),inside:(P=q.capsule.inside)!=null?P:!1});if(q.plane)return this._importPlaneCollider(L,{offset:new C().fromArray((x=q.plane.offset)!=null?x:[0,0,0]),normal:new C().fromArray((S=q.plane.normal)!=null?S:[0,0,1])})}}if(k.sphere)return this._importSphereCollider(L,{offset:new C().fromArray((R=k.sphere.offset)!=null?R:[0,0,0]),radius:(N=k.sphere.radius)!=null?N:0,inside:!1});if(k.capsule)return this._importCapsuleCollider(L,{offset:new C().fromArray((F=k.capsule.offset)!=null?F:[0,0,0]),radius:(V=k.capsule.radius)!=null?V:0,tail:new C().fromArray((H=k.capsule.tail)!=null?H:[0,0,0]),inside:!1});throw new Error(`VRMSpringBoneLoaderPlugin: The collider #${g} has no valid shape`)}),m=(s=h.colliderGroups)==null?void 0:s.map((v,g)=>{var p;return{colliders:((p=v.colliders)!=null?p:[]).flatMap(y=>{const _=f?.[y];return _??(console.warn(`VRMSpringBoneLoaderPlugin: The colliderGroup #${g} attempted to use a collider #${y} but not found`),[])}),name:v.name}});return(o=h.springs)==null||o.forEach((v,g)=>{var p;const M=v.joints,y=(p=v.colliderGroups)==null?void 0:p.map(E=>{const w=m?.[E];if(w==null)throw new Error(`VRMSpringBoneLoaderPlugin: The spring #${g} attempted to use a colliderGroup ${E} but not found`);return w}),_=v.center!=null?u[v.center]:void 0;let A;M.forEach(E=>{if(A){const w=A.node,P=u[w],x=E.node,S=u[x],R={hitRadius:A.hitRadius,dragForce:A.dragForce,gravityPower:A.gravityPower,stiffness:A.stiffness,gravityDir:A.gravityDir!=null?new C().fromArray(A.gravityDir):void 0},N=this._importJoint(P,S,R,y);_&&(N.center=_),c.addJoint(N)}A=E})}),c.setInitState(),c})}_v0Import(e){return dl(this,null,function*(){var t,n,r;const s=e.parser.json;if(!(((t=s.extensionsUsed)==null?void 0:t.indexOf("VRM"))!==-1))return null;const a=(n=s.extensions)==null?void 0:n.VRM,l=a?.secondaryAnimation;if(!l)return null;const c=l?.boneGroups;if(!c)return null;const u=new wm,h=yield e.parser.getDependencies("node"),d=(r=l.colliderGroups)==null?void 0:r.map(f=>{var m;const v=h[f.node];return{colliders:((m=f.colliders)!=null?m:[]).map((p,M)=>{var y,_,A;const E=new C(0,0,0);return p.offset&&E.set((y=p.offset.x)!=null?y:0,(_=p.offset.y)!=null?_:0,p.offset.z?-p.offset.z:0),this._importSphereCollider(v,{offset:E,radius:(A=p.radius)!=null?A:0,inside:!1})})}});return c?.forEach((f,m)=>{const v=f.bones;v&&v.forEach(g=>{var p,M,y,_;const A=h[g],E=new C;f.gravityDir?E.set((p=f.gravityDir.x)!=null?p:0,(M=f.gravityDir.y)!=null?M:0,(y=f.gravityDir.z)!=null?y:0):E.set(0,-1,0);const w=f.center!=null?h[f.center]:void 0,P={hitRadius:f.hitRadius,dragForce:f.dragForce,gravityPower:f.gravityPower,stiffness:f.stiffiness,gravityDir:E},x=(_=f.colliderGroups)==null?void 0:_.map(S=>{const R=d?.[S];if(R==null)throw new Error(`VRMSpringBoneLoaderPlugin: The spring #${m} attempted to use a colliderGroup ${S} but not found`);return R});A.traverse(S=>{var R;const N=(R=S.children[0])!=null?R:null,F=this._importJoint(S,N,P,x);w&&(F.center=w),u.addJoint(F)})})}),e.scene.updateMatrixWorld(),u.setInitState(),u})}_importJoint(e,t,n,r){const s=new VA(e,t,n,r);if(this.jointHelperRoot){const o=new UA(s);this.jointHelperRoot.add(o),o.renderOrder=this.jointHelperRoot.renderOrder}return s}_importSphereCollider(e,t){const n=new b0(t),r=new Pu(n);if(e.add(r),this.colliderHelperRoot){const s=new Cu(r);this.colliderHelperRoot.add(s),s.renderOrder=this.colliderHelperRoot.renderOrder}return r}_importCapsuleCollider(e,t){const n=new S0(t),r=new Pu(n);if(e.add(r),this.colliderHelperRoot){const s=new Cu(r);this.colliderHelperRoot.add(s),s.renderOrder=this.colliderHelperRoot.renderOrder}return r}_importPlaneCollider(e,t){const n=new w0(t),r=new Pu(n);if(e.add(r),this.colliderHelperRoot){const s=new Cu(r);this.colliderHelperRoot.add(s),s.renderOrder=this.colliderHelperRoot.renderOrder}return r}};T0.EXTENSION_NAME="VRMC_springBone";var qA=T0,$A=class{get name(){return"VRMLoaderPlugin"}constructor(i,e){var t,n,r,s,o,a,l,c,u,h;this.parser=i;const d=e?.helperRoot,f=e?.autoUpdateHumanBones;this.expressionPlugin=(t=e?.expressionPlugin)!=null?t:new cE(i),this.firstPersonPlugin=(n=e?.firstPersonPlugin)!=null?n:new hE(i),this.humanoidPlugin=(r=e?.humanoidPlugin)!=null?r:new _E(i,{helperRoot:d,autoUpdateHumanBones:f}),this.lookAtPlugin=(s=e?.lookAtPlugin)!=null?s:new DE(i,{helperRoot:d}),this.metaPlugin=(o=e?.metaPlugin)!=null?o:new OE(i),this.mtoonMaterialPlugin=(a=e?.mtoonMaterialPlugin)!=null?a:new KE(i),this.materialsHDREmissiveMultiplierPlugin=(l=e?.materialsHDREmissiveMultiplierPlugin)!=null?l:new QE(i),this.materialsV0CompatPlugin=(c=e?.materialsV0CompatPlugin)!=null?c:new oA(i),this.springBonePlugin=(u=e?.springBonePlugin)!=null?u:new qA(i,{colliderHelperRoot:d,jointHelperRoot:d}),this.nodeConstraintPlugin=(h=e?.nodeConstraintPlugin)!=null?h:new AA(i,{helperRoot:d})}beforeRoot(){return cl(this,null,function*(){yield this.materialsV0CompatPlugin.beforeRoot(),yield this.mtoonMaterialPlugin.beforeRoot()})}loadMesh(i){return cl(this,null,function*(){return yield this.mtoonMaterialPlugin.loadMesh(i)})}getMaterialType(i){const e=this.mtoonMaterialPlugin.getMaterialType(i);return e??null}extendMaterialParams(i,e){return cl(this,null,function*(){yield this.materialsHDREmissiveMultiplierPlugin.extendMaterialParams(i,e),yield this.mtoonMaterialPlugin.extendMaterialParams(i,e)})}afterRoot(i){return cl(this,null,function*(){yield this.metaPlugin.afterRoot(i),yield this.humanoidPlugin.afterRoot(i),yield this.expressionPlugin.afterRoot(i),yield this.lookAtPlugin.afterRoot(i),yield this.firstPersonPlugin.afterRoot(i),yield this.springBonePlugin.afterRoot(i),yield this.nodeConstraintPlugin.afterRoot(i),yield this.mtoonMaterialPlugin.afterRoot(i);const e=i.userData.vrmMeta,t=i.userData.vrmHumanoid;if(e&&t){const n=new BE({scene:i.scene,expressionManager:i.userData.vrmExpressionManager,firstPerson:i.userData.vrmFirstPerson,humanoid:t,lookAt:i.userData.vrmLookAt,meta:e,materials:i.userData.vrmMToonMaterials,springBoneManager:i.userData.vrmSpringBoneManager,nodeConstraintManager:i.userData.vrmNodeConstraintManager});i.userData.vrm=n}})}};function jA(i){const e=new Set;return i.traverse(t=>{if(!t.isMesh)return;const n=t;e.add(n)}),e}function Tm(i,e,t){if(e.size===1){const o=e.values().next().value;if(o.weight===1)return i[o.index]}const n=new Float32Array(i[0].count*3);let r=0;if(t)r=1;else for(const o of e)r+=o.weight;for(const o of e){const a=i[o.index],l=o.weight/r;for(let c=0;c<a.count;c++)n[c*3+0]+=a.getX(c)*l,n[c*3+1]+=a.getY(c)*l,n[c*3+2]+=a.getZ(c)*l}return new Ct(n,3)}function YA(i){var e;const t=jA(i.scene),n=new Map,r=(e=i.expressionManager)==null?void 0:e.expressionMap;if(r!=null)for(const[s,o]of Object.entries(r)){const a=new Set;for(const l of o.binds)if(l instanceof Jl){if(l.weight!==0)for(const c of l.primitives){let u=n.get(c);u==null&&(u=new Map,n.set(c,u));let h=u.get(s);h==null&&(h=new Set,u.set(s,h)),h.add(l)}a.add(l)}for(const l of a)o.deleteBind(l)}for(const s of t){const o=n.get(s);if(o==null)continue;const a=s.geometry.morphAttributes;s.geometry.morphAttributes={};const l=s.geometry.clone();s.geometry=l;const c=l.morphTargetsRelative,u=a.position!=null,h=a.normal!=null,d={},f={},m=[];if(u||h){u&&(d.position=[]),h&&(d.normal=[]);let v=0;for(const[g,p]of o)u&&(d.position[v]=Tm(a.position,p,c)),h&&(d.normal[v]=Tm(a.normal,p,c)),r?.[g].addBind(new Jl({index:v,weight:1,primitives:[s]})),f[g]=v,m.push(0),v++}l.morphAttributes=d,s.morphTargetDictionary=f,s.morphTargetInfluences=m}}function ZA(i){var e;const t=KA(i),n=new Set;for(const h of t)n.has(h.geometry)&&(h.geometry=iR(h.geometry)),n.add(h.geometry);const r=new Map;for(const h of n){const d=h.getAttribute("skinIndex"),f=(e=r.get(d))!=null?e:new Map;r.set(d,f);const m=h.getAttribute("skinWeight"),v=JA(d,m);f.set(m,v)}const s=new Map;for(const h of t){const d=QA(h,r);s.set(h,d)}const o=[];for(const[h,d]of s){let f=!1;for(const m of o)if(eR(d,m.boneInverseMap)){f=!0,m.meshes.add(h);for(const[g,p]of d)m.boneInverseMap.set(g,p);break}f||o.push({boneInverseMap:d,meshes:new Set([h])})}const a=new Map,l=new Lu,c=new Lu,u=new Lu;for(const h of o){const{boneInverseMap:d,meshes:f}=h,m=Array.from(d.keys()),v=Array.from(d.values()),g=new co(m,v),p=c.getOrCreate(g);for(const M of f){const y=M.geometry.getAttribute("skinIndex"),_=l.getOrCreate(y),A=M.skeleton.bones,E=A.map(x=>u.getOrCreate(x)).join(","),w=`${_};${p};${E}`;let P=a.get(w);P==null&&(P=y.clone(),tR(P,A,m),a.set(w,P)),M.geometry.setAttribute("skinIndex",P)}for(const M of f)M.bind(g,new Ye)}}function KA(i){const e=new Set;return i.traverse(t=>{if(!t.isSkinnedMesh)return;const n=t;e.add(n)}),e}function JA(i,e){const t=new Set;for(let n=0;n<i.count;n++)for(let r=0;r<i.itemSize;r++){const s=i.getComponent(n,r);e.getComponent(n,r)!==0&&t.add(s)}return t}function QA(i,e){const t=new Map,n=i.skeleton,r=i.geometry,s=r.getAttribute("skinIndex"),o=r.getAttribute("skinWeight"),a=e.get(s),l=a?.get(o);if(!l)throw new Error("Unreachable. attributeUsedIndexSetMap does not know the skin index attribute or the skin weight attribute.");for(const c of l)t.set(n.bones[c],n.boneInverses[c]);return t}function eR(i,e){for(const[t,n]of i.entries()){const r=e.get(t);if(r!=null&&!nR(n,r))return!1}return!0}function tR(i,e,t){const n=new Map;for(const s of e)n.set(s,n.size);const r=new Map;for(const[s,o]of t.entries()){const a=n.get(o);r.set(a,s)}for(let s=0;s<i.count;s++)for(let o=0;o<i.itemSize;o++){const a=i.getComponent(s,o),l=r.get(a);i.setComponent(s,o,l)}i.needsUpdate=!0}function nR(i,e,t){if(t=t||1e-4,i.elements.length!=e.elements.length)return!1;for(let n=0,r=i.elements.length;n<r;n++)if(Math.abs(i.elements[n]-e.elements[n])>t)return!1;return!0}var Lu=class{constructor(){this._objectIndexMap=new Map,this._index=0}get(i){return this._objectIndexMap.get(i)}getOrCreate(i){let e=this._objectIndexMap.get(i);return e==null&&(e=this._index,this._objectIndexMap.set(i,e),this._index++),e}};function iR(i){var e,t,n,r;const s=new gt;s.name=i.name,s.setIndex(i.index);for(const[o,a]of Object.entries(i.attributes))s.setAttribute(o,a);for(const[o,a]of Object.entries(i.morphAttributes))s.morphAttributes[o]=a.concat();s.morphTargetsRelative=i.morphTargetsRelative,s.groups=[];for(const o of i.groups)s.addGroup(o.start,o.count,o.materialIndex);return s.boundingSphere=(t=(e=i.boundingSphere)==null?void 0:e.clone())!=null?t:null,s.boundingBox=(r=(n=i.boundingBox)==null?void 0:n.clone())!=null?r:null,s.drawRange.start=i.drawRange.start,s.drawRange.count=i.drawRange.count,s.userData=i.userData,s}function Em(i){if(Object.values(i).forEach(e=>{e?.isTexture&&e.dispose()}),i.isShaderMaterial){const e=i.uniforms;e&&Object.values(e).forEach(t=>{const n=t.value;n?.isTexture&&n.dispose()})}i.dispose()}function rR(i){const e=i.geometry;e&&e.dispose();const t=i.skeleton;t&&t.dispose();const n=i.material;n&&(Array.isArray(n)?n.forEach(r=>Em(r)):n&&Em(n))}function sR(i){i.traverse(rR)}function oR(i,e){var t,n;console.warn("VRMUtils.removeUnnecessaryJoints: removeUnnecessaryJoints is deprecated. Use combineSkeletons instead. combineSkeletons contributes more to the performance improvement. This function will be removed in the next major version.");const r=(t=e?.experimentalSameBoneCounts)!=null?t:!1,s=[];i.traverse(l=>{l.type==="SkinnedMesh"&&s.push(l)});const o=new Map;let a=0;for(const l of s){const u=l.geometry.getAttribute("skinIndex");if(o.has(u))continue;const h=new Map,d=new Map;for(let f=0;f<u.count;f++)for(let m=0;m<u.itemSize;m++){const v=u.getComponent(f,m);let g=h.get(v);g==null&&(g=h.size,h.set(v,g),d.set(g,v)),u.setComponent(f,m,g)}u.needsUpdate=!0,o.set(u,d),a=Math.max(a,h.size)}for(const l of s){const u=l.geometry.getAttribute("skinIndex"),h=o.get(u),d=[],f=[],m=r?a:h.size;for(let g=0;g<m;g++){const p=(n=h.get(g))!=null?n:0;d.push(l.skeleton.bones[p]),f.push(l.skeleton.boneInverses[p])}const v=new co(d,f);l.bind(v,new Ye)}}function aR(i){const e=new Map;i.traverse(t=>{var n,r,s,o;if(!t.isMesh)return;const a=t,l=a.geometry,c=l.index;if(c==null)return;const u=e.get(l);if(u!=null){a.geometry=u;return}const h=Object.values(l.attributes)[0].count,d=new Array(h);let f=0;const m=c.array;for(let _=0;_<m.length;_++){const A=m[_];d[A]||(d[A]=!0,f++)}if(f===h)return;const v=[],g=[];let p=0;for(let _=0;_<d.length;_++)if(d[_]){const A=p++;v[_]=A,g[A]=_}const M=new gt;M.name=l.name,M.morphTargetsRelative=l.morphTargetsRelative,l.groups.forEach(_=>{M.addGroup(_.start,_.count,_.materialIndex)}),M.boundingBox=(r=(n=l.boundingBox)==null?void 0:n.clone())!=null?r:null,M.boundingSphere=(o=(s=l.boundingSphere)==null?void 0:s.clone())!=null?o:null,M.setDrawRange(l.drawRange.start,l.drawRange.count),M.userData=l.userData,e.set(l,M);{const _=c.array,A=new _.constructor(_.length);for(let E=0;E<_.length;E++){const w=_[E],P=v[w];A[E]=P}M.setIndex(new Ct(A,1,!1))}Object.keys(l.attributes).forEach(_=>{const A=l.attributes[_];if(A.isInterleavedBufferAttribute)throw new Error("removeUnnecessaryVertices: InterleavedBufferAttribute is not supported");const E=A.array,{itemSize:w,normalized:P}=A,x=new E.constructor(g.length*w);g.forEach((S,R)=>{for(let N=0;N<w;N++)x[R*w+N]=E[S*w+N]}),M.setAttribute(_,new Ct(x,w,P))});let y=!0;Object.keys(l.morphAttributes).forEach(_=>{M.morphAttributes[_]=[];const A=l.morphAttributes[_];for(let E=0;E<A.length;E++){const w=A[E];if(w.isInterleavedBufferAttribute)throw new Error("removeUnnecessaryVertices: InterleavedBufferAttribute is not supported");const P=w.array,{itemSize:x,normalized:S}=w,R=new P.constructor(g.length*x);g.forEach((N,F)=>{for(let V=0;V<x;V++)R[F*x+V]=P[N*x+V]}),y=y&&R.every(N=>N===0),M.morphAttributes[_][E]=new Ct(R,x,S)}}),y&&(M.morphAttributes={}),a.geometry=M}),Array.from(e.keys()).forEach(t=>{t.dispose()})}function lR(i){var e;((e=i.meta)==null?void 0:e.metaVersion)==="0"&&(i.scene.rotation.y=Math.PI)}var ts=class{constructor(){}};ts.combineMorphs=YA;ts.combineSkeletons=ZA;ts.deepDispose=sR;ts.removeUnnecessaryJoints=oR;ts.removeUnnecessaryVertices=aR;ts.rotateVRM0=lR;/*!
 * @pixiv/three-vrm-core v3.4.0
 * The implementation of core features of VRM, for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2025 pixiv Inc.
 * @pixiv/three-vrm-core is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 *//*!
 * @pixiv/three-vrm-materials-mtoon v3.4.0
 * MToon (toon material) module for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2025 pixiv Inc.
 * @pixiv/three-vrm-materials-mtoon is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 *//*!
 * @pixiv/three-vrm-materials-hdr-emissive-multiplier v3.4.0
 * Support VRMC_hdr_emissiveMultiplier for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2025 pixiv Inc.
 * @pixiv/three-vrm-materials-hdr-emissive-multiplier is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 *//*!
 * @pixiv/three-vrm-materials-v0compat v3.4.0
 * VRM0.0 materials compatibility layer plugin for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2025 pixiv Inc.
 * @pixiv/three-vrm-materials-v0compat is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 *//*!
 * @pixiv/three-vrm-node-constraint v3.4.0
 * Node constraint module for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2025 pixiv Inc.
 * @pixiv/three-vrm-node-constraint is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 *//*!
 * @pixiv/three-vrm-springbone v3.4.0
 * Spring bone module for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2025 pixiv Inc.
 * @pixiv/three-vrm-springbone is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 */function cR(i,e){const t=e.normalizedHumanBonesRoot;t.updateWorldMatrix(!0,!0);const n=m=>t.worldToLocal(e.getNormalizedBoneNode(m).getWorldPosition(new C)),r=e.normalizedRestPose.hips.position,s=r[1]*.1,o=[0,i.duration],a=[],l=new Set;let c=0;function u(m,v){const g=e.getNormalizedBoneNode(m);if(!g)return;l.add(g.uuid);const p=new Je().setFromAxisAngle(new C(0,0,1),v).toArray();a.push(new tr(`${g.uuid}.quaternion`,o,[...p,...p]))}const h=n("hips");for(const m of["left","right"]){const v=n(`${m}UpperLeg`),g=n(`${m}Foot`),p=g.x-v.x,M=g.y-v.y,y=Math.hypot(p,M),_=h.x+Math.sign(v.x-h.x)*s/2,A=Math.asin(Math.max(-1,Math.min(1,(_-v.x)/y)))-Math.atan2(p,-M);u(`${m}UpperLeg`,A),u(`${m}LowerLeg`,0),u(`${m}Foot`,-A),u(`${m}Toes`,0),c+=(p*Math.sin(A)+M*Math.cos(A)-M)/2}u("hips",0);const d=e.getNormalizedBoneNode("hips"),f=[r[0],r[1]-c,r[2]];return a.push(new nr(`${d.uuid}.position`,o,[...f,...f])),new to("idle",i.duration,[...i.tracks.filter(m=>!l.has(m.name.split(".")[0])),...a])}const Ls=Object.freeze({till:{template:"swing",duration:.9,hitAt:.48,tool:"hoe"},plant:{template:"reach",duration:.8,hitAt:.42},water:{template:"water",duration:1.2,hitAt:.65,tool:"can"},harvest:{template:"reach",duration:.9,hitAt:.48},chop:{template:"swing",duration:1.05,hitAt:.55,tool:"axe"},buildHome:{template:"swing",duration:.95,hitAt:.5,tool:"hammer"},upgradeHome:{template:"swing",duration:.95,hitAt:.5,tool:"hammer"}}),Du=[0,.14,.36,.55,.68,.84,1],Nu=[0,0,0,0,0,0,0],uR={swing:{chest:{x:[0,-.04,-.12,.22,.12,.03,0],y:[0,-.06,-.15,.12,.08,.02,0]},rightUpperArm:{x:[0,-.6,-2,-.5,-.3,-.1,0]},rightLowerArm:{x:[0,-.5,-1,.1,.15,0,0]},leftUpperArm:{x:[0,-.2,-.4,-.3,-.2,-.05,0]},head:{x:[0,0,.05,.12,.08,.02,0]}},reach:{chest:{x:[0,.12,.4,.52,.4,.12,0]},rightUpperArm:{x:[0,-.3,-.7,-.8,-.65,-.25,0]},rightLowerArm:{x:[0,-.2,-.45,-.3,-.5,-.15,0]},leftUpperArm:{x:[0,.08,.2,.25,.18,.05,0]},head:{x:[0,.05,.16,.2,.16,.05,0]}},water:{chest:{x:[0,.05,.12,.15,.15,.06,0]},rightUpperArm:{x:[0,-.25,-.6,-.65,-.65,-.25,0]},rightLowerArm:{x:[0,-.2,-.65,-.65,-.65,-.25,0]},rightHand:{z:[0,0,-.15,-.65,-.65,-.1,0]},leftUpperArm:{x:[0,-.1,-.25,-.25,-.25,-.1,0]},head:{x:[0,.03,.1,.13,.13,.03,0]}}};function hR(i,e,t){const n=Ls[i];if(!n)throw new Error("Unknown work action: "+i);const r=new Map;for(const a of Object.keys(t.normalizedHumanBones)){const l=t.getNormalizedBoneNode(a);l&&r.set(l.uuid,a)}const s=Du.map(a=>a*n.duration),o=e.tracks.map(a=>{const l=Array.from(a.createInterpolant().evaluate(0));if(a.name.endsWith(".position"))return new nr(a.name,s,Du.flatMap(()=>l));const c=r.get(a.name.split(".")[0]),u=uR[n.template][c],h=new Je().fromArray(l),d=[];let f;for(let m=0;m<Du.length;m++){const v=new Je().setFromEuler(new vn((u?.x??Nu)[m],(u?.y??Nu)[m],(u?.z??Nu)[m],"XYZ")),g=h.clone().multiply(v).normalize();f&&f.dot(g)<0&&g.set(-g.x,-g.y,-g.z,-g.w),d.push(...g.toArray()),f=g}return new tr(a.name,s,d)});return new to(i,n.duration,o)}function dR(i,e){const t=e.humanoid.normalizedRestPose.hips.position,n=t[1]/i.hipsHeight;if(!(n>0))throw new Error("角色缺少有效的髋部高度，无法适配动作。");return i.clips.map(r=>{const s=[];for(const o of r.tracks){const a=e.humanoid.getNormalizedBoneNode(o.bone);if(!a)continue;const l=o.values.slice();if(o.property==="quaternion"){if(e.meta.metaVersion==="0")for(let c=0;c<l.length;c+=4)l[c]*=-1,l[c+2]*=-1;s.push(new tr(a.uuid+".quaternion",o.times,l))}else if(o.bone==="hips"&&o.property==="position"){for(let c=0;c<l.length;c+=3)l[c]=t[0],l[c+1]*=n,l[c+2]=t[2];s.push(new nr(a.uuid+".position",o.times,l))}}if(!s.length)throw new Error("无法映射 "+r.name+" 动作。");return new to(r.name,r.duration,s)})}function fR(i,e,{onTool:t=()=>{}}={}){const n=dR(e,i).map(g=>g.name==="idle"?cR(g,i.humanoid):g),r=n.find(g=>g.name==="idle");if(!r)throw new Error("缺少 idle 动作。");const s=new Jx(i.scene),o=Object.fromEntries(n.map(g=>[g.name,s.clipAction(g)]));for(const g of["idle","walk","run"]){if(!o[g])throw new Error("缺少 "+g+" 动作。");o[g].setEffectiveWeight(g==="idle"?1:0).play()}const a=Object.fromEntries(Object.keys(Ls).map(g=>{const p=s.clipAction(hR(g,r,i.humanoid));return p.setLoop(Km,1),p.clampWhenFinished=!0,[g,p]})),l=i.humanoid.normalizedRestPose.hips.position[1]/.9,c=1.5*l,u=3.6*l,h={idle:1,walk:0,run:0};let d="idle",f=null,m=!1;function v(){f&&(f.action.stop(),f=null,t(null),o.idle.reset().setEffectiveWeight(1).play(),o.walk.setEffectiveWeight(0),o.run.setEffectiveWeight(0),h.idle=1,h.walk=0,h.run=0,s.update(0))}return{walkSpeed:c,runSpeed:u,get busy(){return!!f},startWork({kind:g,onHit:p=()=>{},onComplete:M=()=>{}}={}){if(m||f||!Ls[g])return!1;const y=a[g];return y.reset().setEffectiveTimeScale(1).setEffectiveWeight(0).play(),f={kind:g,action:y,elapsed:0,hit:!1,onHit:p,onComplete:M},t(Ls[g].tool??null),!0},cancelWork:v,update(g,p=0){if(m)return;const M=Math.max(0,Number.isFinite(g)?g:0);p=f?0:Math.max(0,Number.isFinite(p)?p:0);const y=bt.smoothstep(p,.02,c*.65),_=bt.smoothstep(p,c*1.1,u*.9),A={idle:1-y,walk:y*(1-_),run:y*_},E=p<.03?"idle":p>c*1.5?"run":"walk";E!==d&&(E!=="idle"&&d!=="idle"&&(o[E].time=o[d].time/o[d].getClip().duration*o[E].getClip().duration),d=E);let w=0;const P=f;if(P){P.elapsed+=M;const S=Ls[P.kind].duration;w=Math.min(1,P.elapsed/.12,Math.max(0,(S-P.elapsed)/.15)),P.action.setEffectiveWeight(w)}let x=0;for(const S of["idle","walk","run"])h[S]=bt.damp(h[S],A[S],14,M),x+=h[S];for(const S of["idle","walk","run"])o[S].setEffectiveWeight(h[S]/x*(1-w));if(o.walk.setEffectiveTimeScale(bt.clamp(p/c,.3,1.5)),o.run.setEffectiveTimeScale(bt.clamp(p/u,.35,1.3)),s.update(M),P&&f===P){const S=Ls[P.kind];!P.hit&&P.elapsed>=S.hitAt&&(P.hit=!0,P.onHit()===!1&&f===P&&v()),f===P&&P.elapsed>=S.duration&&(v(),P.onComplete())}},dispose(){m||(v(),m=!0,s.stopAllAction(),s.uncacheRoot(i.scene))}}}function pR(i){const e=i.humanoid.getRawBoneNode("rightHand"),t=i.humanoid.getNormalizedBoneNode("rightHand");if(!e||!t)return{show(){}};i.scene.updateMatrixWorld(!0);const n=new Fe;n.name="held-tool",n.quaternion.copy(e.getWorldQuaternion(new Je).invert()).multiply(t.getWorldQuaternion(new Je)),e.add(n);const r=new Tr({color:9659453,roughness:.95}),s=new Tr({color:9149597,metalness:.15,roughness:.7}),o=new Tr({color:8101769,roughness:.75}),a=new Map;function l(c,u,h,d,f,m,v=0,g=0,p=0){const M=new De(u,h);return M.position.set(d,f,m),M.rotation.set(v,g,p),c.add(M),M}for(const c of["hoe","axe","hammer","can"]){const u=new Fe;if(u.name="tool:"+c,u.visible=!1,n.add(u),a.set(c,u),c==="can")l(u,new rn(.14,.12,.23,10),o,0,-.05,.03),l(u,new rn(.035,.045,.27,7),o,0,.01,.23,Math.PI/2.8),l(u,new Qs(.1,.018,5,12),s,0,.12,-.01);else{const h=c==="hammer"?.48:.83;l(u,new rn(.022,.025,h,7),r,0,h*.24,0),c==="hoe"&&l(u,new ri(.25,.035,.14),s,0,h*.72,.045),c==="axe"&&l(u,new ri(.25,.19,.055),s,.09,h*.67,0),c==="hammer"&&l(u,new ri(.27,.13,.13),s,0,h*.7,0)}}return{mount:n,show(c){for(const[u,h]of a)h.visible=u===c}}}const E0=new URL("../media/",location.href),Am=E0.href,A0=Object.freeze({"009":{file:"G-009.vrm",height:1.73},"005":{file:"G-005-03.vrm",height:1.63},"003":{file:"G-003-01.vrm",height:1.61}});let Uu;function mR(i){const e=new DataView(i);if(e.byteLength<20||e.getUint32(0,!0)!==1179937895||e.getUint32(4,!0)!==2||e.getUint32(8,!0)!==e.byteLength||e.getUint32(16,!0)!==1313821514)throw new Error("角色文件不是有效的 GLB 2.0。");const t=e.getUint32(12,!0);if(20+t>e.byteLength)throw new Error("角色文件数据不完整。");const n=JSON.parse(new TextDecoder().decode(new Uint8Array(i,20,t)));if([...n.buffers??[],...n.images??[]].some(r=>r.uri))throw new Error("角色文件必须内嵌全部模型与纹理。");if(!n.extensions?.VRM&&!n.extensions?.VRMC_vrm)throw new Error("角色缺少 VRM 数据。");return n}function ec(i){const e=new Set,t=new Set;i.traverse(n=>{n.geometry&&e.add(n.geometry),n.skeleton&&e.add(n.skeleton);for(const r of Array.isArray(n.material)?n.material:n.material?[n.material]:[]){e.add(r);for(const s of Object.values(r))s?.isTexture&&e.add(s);for(const s of Object.values(r.uniforms??{}))for(const o of Array.isArray(s.value)?s.value:[s.value])o?.isTexture&&e.add(o)}});for(const n of e)n.isTexture&&t.add(n.source?.data??n.image);i.removeFromParent();for(const n of e)n.dispose();for(const n of t)n?.close?.();i.clear()}function gR(i,e,t="009",{textureAnisotropy:n=1}={}){const r=A0[t];if(!r)throw new Error("未知角色。");let s;const o=new Fe;o.name="player-avatar:"+t,o.userData.dynamic=!0;try{ts.rotateVRM0(i),i.scene.updateMatrixWorld(!0);const a=new Ii().setFromObject(i.scene),l=a.isEmpty()?r.height:a.max.y-a.min.y,c=r.height/Math.max(.5,l);i.scene.scale.multiplyScalar(c),i.scene.position.y=a.isEmpty()?0:-a.min.y*c;const u=new Set;i.scene.traverse(m=>{if(!m.isMesh)return;const v=Array.isArray(m.material)?m.material:[m.material];m.frustumCulled=!1,m.castShadow=v.some(g=>g&&!g.isOutline&&(!g.transparent||g.alphaTest>0));for(const g of v)if(g){for(const p of Object.values(g))p?.isTexture&&u.add(p);for(const p of Object.values(g.uniforms??{}))for(const M of Array.isArray(p.value)?p.value:[p.value])M?.isTexture&&u.add(M)}});for(const m of u)m.minFilter=Ti,m.generateMipmaps=!0,m.anisotropy=Math.max(1,Math.min(8,Number(n)||1)),m.needsUpdate=!0;o.add(i.scene);let h;s=fR(i,e,{onTool:m=>h?.show(m)}),s.update(0,0),i.update(0),h=pR(i);let d=!1,f=0;return{root:o,walkSpeed:s.walkSpeed*c,runSpeed:s.runSpeed*c,get busy(){return!d&&s.busy},startWork(m){return!d&&s.startWork(m)},cancelWork(){d||s.cancelWork()},update(m,v=0){if(d)return;const g=Math.max(0,Number.isFinite(m)?m:0);f+=g,s.update(g,v/c);const p=f%4.7;i.expressionManager?.setValue("blink",p<.16?Math.sin(p/.16*Math.PI):0),i.update(Math.min(g,.05))},dispose(){d||(d=!0,s.dispose(),ec(o))}}}catch(a){throw s?.dispose(),i.scene.parent||o.add(i.scene),ec(o),a}}async function vR(i,e){const t=Number(i.headers.get("content-length"));if(!i.body||!t){const l=await i.arrayBuffer();return e?.(.82),l}const n=i.body.getReader(),r=[];let s=0;for(;;){const l=await n.read();if(l.done)break;r.push(l.value),s+=l.value.length,e?.(Math.min(.82,s/t*.82))}const o=new Uint8Array(s);let a=0;for(const l of r)o.set(l,a),a+=l.length;return o.buffer}async function _R({scene:i,avatar:e="009",onProgress:t,textureAnisotropy:n=1}={}){const r=A0[e];if(!r)throw new Error("未知角色，请重新选择角色。");t?.(0);let s;try{const o=await K0(Am+"models/unfallen/"+r.file);if(!o.ok)throw new Error("模型读取失败（"+o.status+"）。");const a=await vR(o,t);mR(a);const l=new TT;l.register(f=>new $A(f));const c=await l.parseAsync(a,"");if(s=c.userData.vrm,!s)throw ec(c.scene),new Error("模型缺少可用的人形骨骼。");t?.(.9),Uu??=fetch(Am+"animations/mixamo-locomotion.json").then(f=>{if(!f.ok)throw new Error("角色动作读取失败。");return f.json()}).catch(f=>{throw Uu=null,f});const u=await Uu,h=s;s=null;const d=gR(h,u,e,{textureAnisotropy:n});return i?.add(d.root),t?.(1),d}catch(o){throw s&&ec(s.scene),new Error("角色未能加载，请重试。"+(o.message??o))}}const xR=new Set(gc.map(i=>i.id)),R0=i=>i.every((e,t)=>e===Cd[t]),Qo=Object.freeze({photo:Object.freeze({title:"旧照片的背面",text:"照片里的小路通向两棵相依的樱树。背面写着：穿过双生樱，左狐望古樱，右狐听溪声。灯亮以后，墙上的春路才会显现。"}),trail:Object.freeze({title:"双生樱下的踪迹",text:"两棵樱树与旧照片重合了。落花间的石阶通向林中小祠；两尊石狐的底座都能转动。"}),mural:Object.freeze({title:"复色墙绘",text:"灯火染回墙绘：双生樱旁的竹篱侧门后，藏着一条绕回祭典小院的春日小路。现在可以打开小祠侧门了。"})});function Vd(){return{photo:!1,trail:!1,fox:[0,0],solved:!1,mural:!1,gate:!1}}function yR(i,{lit:e=[],legacy:t=!1}={}){return i===void 0&&t?e.includes(On)?{photo:!0,trail:!0,fox:[...Cd],solved:!0,mural:!0,gate:!0}:Vd():!i||typeof i!="object"||Array.isArray(i)||["photo","trail","solved","mural","gate"].some(n=>typeof i[n]!="boolean")||!Array.isArray(i.fox)||i.fox.length!==2||i.fox.some(n=>!Number.isInteger(n)||n<0||n>3)||i.photo&&!e.includes("tutorial")||i.trail&&!i.photo||!i.trail&&(i.fox.some(n=>n!==0)||i.solved)||i.solved!==R0(i.fox)||e.includes(On)&&!i.solved||i.mural&&!e.includes(On)||i.gate&&!i.mural||e.includes("shrine")&&!i.gate?null:{photo:i.photo,trail:i.trail,fox:[...i.fox],solved:i.solved,mural:i.mural,gate:i.gate}}function C0(i,e){const t=i.exploration;return!t||!i.lit.includes("tutorial")?!1:e==="photo"?!0:e==="trail"?t.photo:e==="fox-left"||e==="fox-right"?t.trail:e==="mural"?i.lit.includes(On):e==="gate"?t.mural:!1}function MR(i,e,{distance:t,visible:n}={}){const r=a=>({ok:!1,message:a,kind:e,changed:!1});if(!xR.has(e))return r("这里没有可以查看的线索。");if(typeof t!="number"||!Number.isFinite(t)||t<0||t>ba)return r("再走近一点，看看这里留下了什么。");if(n!==!0)return r("绕到前面，才能看清这里的线索。");if(!i.lit.includes("tutorial"))return r("先点亮小路上的春灯，再走进树林。");const s=i.exploration;if(!s)return r("这一段探索还没有准备好。");if(!C0(i,e))return e==="trail"?r("先看看住宅门前的旧照片，才能认出这条小路。"):e.startsWith("fox-")?r("先沿旧照片找到双生樱，辨认通向小祠的踪迹。"):r(e==="mural"?"墙绘仍是一片纸色。先解开石狐机关，点亮小祠灯。":e==="gate"?"先看看灯火下的墙绘，寻找侧门的线索。":"还需要寻找前面的线索。");if(e==="photo"||e==="trail"||e==="mural"){const a=!s[e];return s[e]=!0,{ok:!0,message:Qo[e].text,kind:e,changed:a}}if(e==="gate"){const a=!s.gate;return s.gate=!0,{ok:!0,message:a?"竹篱侧门打开了！沿着新小路，可以回到祭典小院。":"侧门已经打开，祭典小院就在这条小路的另一端。",kind:"gate",changed:a}}if(s.solved)return{ok:!0,message:"左狐望古樱，右狐听溪声。石狐机关已经解开。",kind:"fox",changed:!1};const o=e==="fox-left"?0:1;return s.fox[o]=(s.fox[o]+1)%Ep.length,s.solved=R0(s.fox),{ok:!0,message:s.solved?"两尊石狐轻轻一响，一支春烛从底座间跃出。循着樱瓣狐火，去点亮小祠灯吧。":`${o===0?"左":"右"}石狐现在朝向${Ep[s.fox[o]]}。再想想旧照片背面的话。`,kind:"fox",changed:!0,completed:s.solved,reward:s.solved?1:0}}function go(i){const e=i.exploration||Vd();return!i.starterCandle&&!i.lit.includes("tutorial")?{id:"starter-candle",kind:"exploration",label:"拾起春烛",objective:"小路上的一缕春火",hint:"出生点前方有一支微微发光的春烛。走近按 E，或点击「拾取」，把它收好。",coarse:!1}:i.lit.includes("tutorial")?e.photo?e.trail?e.solved?i.lit.includes(On)?e.mural?e.gate?null:{id:"gate",pointId:"gate",kind:"exploration",label:"打开竹篱侧门",objective:"打开通往祭典小院的近路",hint:"墙绘指向小祠侧面的竹篱门。走近打开它，让两片街景连起来。"}:{id:"mural",pointId:"mural",kind:"exploration",label:"查看复色墙绘",objective:"看看灯火显出的墙绘",hint:"等待色彩铺上小祠的墙面，看看画里藏着哪条小路。"}:{id:On,kind:"lamp",label:"点亮小祠灯",objective:"让灯火染回小祠春色",hint:"石狐机关已解开，走近小祠灯，把墙绘和庭院染回春色。"}:{id:"fox",pointId:e.fox[0]!==Cd[0]?"fox-left":"fox-right",kind:"exploration",label:"转动石狐",objective:"解开林中小祠的石狐机关",hint:"查看手记里的旧照片，转动两尊石狐，让它们望向照片所说的地方。"}:{id:"trail",pointId:"trail",kind:"exploration",label:"辨认双生樱",objective:"沿旧照片寻找双生樱",hint:"沿落花小路走进树林，寻找照片里相依的两棵樱树。"}:{id:"photo",pointId:"photo",kind:"exploration",label:"查看旧照片",objective:"住宅门前的旧照片",hint:"河畔南侧的住宅门前，留着一张通向树林的旧照片。"}:{id:"tutorial",kind:"lamp",label:"点亮春灯",objective:"从第一盏灯开始",hint:"走近出生小路上的春灯，让小路恢复春色。"}}const Hd=new Map(vi.map(i=>[i.id,i])),tc=new Map(pa.map(i=>[i.id,i])),P0=Object.freeze({water:Object.freeze(["water-a","water-b","water-c"]),stars:Object.freeze(["stars-outer","stars-middle","stars-inner"])}),SR=Object.freeze({leaf:"叶纹",moon:"月纹",flower:"花纹"}),Kh=(i,e)=>i.every((t,n)=>t===e[n]),Rm=i=>Array.isArray(i)&&i.length===3&&Array.from(i).every(e=>Number.isInteger(e)&&e>=0&&e<4),Cm=i=>i&&typeof i=="object"&&!Array.isArray(i),Gd=Object.freeze({chimes:Object.freeze({title:"风铃竹庭的短笺",text:"竹叶先应，月影随后，落花收尾。面向三枚风铃，依次敲响中间的叶纹、右边的月纹、左边的花纹。庭院等待这段春夜的回声。",hint:"看清三枚风铃的纹样，按短笺里的先后敲响风铃。敲错后，可以从短笺的第一声重新开始。"}),water:Object.freeze({title:"山茶水庭的石刻",text:"竹筒是来水之处，山茶池是归水之处。转动三段弯渠，让每段的两个开口接上相邻的石渠，水就能穿过庭院。",hint:"沿固定水渠观察每段弯槽的开口，把水源到山茶池之间断开的三处连接起来。"}),stars:Object.freeze({title:"星见石园的星图",text:"窗格依次刻着星、日、花。外、中、内三重星盘各有月、星、花、日四种符号，把对应图案转到固定的箭头下。",hint:"窗格从左到右对应外环、中环、内环。观察每环固定的箭头，让窗格里的图案停在箭头处。"})});function _c(){return{chimes:{read:!1,progress:0,solved:!1},water:{read:!1,turns:[...Zl],solved:!1},stars:{read:!1,turns:[0,0,0],solved:!1}}}function Rr(i){const e=(i.starterCandle?1:0)+(i.exploration?.solved?1:0)+vi.reduce((r,s)=>r+(i.puzzles?.[s.id]?.solved?jr[s.id]:0),0),t=i.lit.length,n=i.candleCredit||0;return{available:Math.max(0,e+n-t),earned:e,spent:t,credit:n}}function wR(i,{legacy:e=!1}={}){if(i===void 0&&e)return _c();if(!Cm(i))return null;const{chimes:t,water:n,stars:r}=i;return![t,n,r].every(Cm)||[t,n,r].some(s=>typeof s.read!="boolean"||typeof s.solved!="boolean")||!Number.isInteger(t.progress)||t.progress<0||t.progress>Zr.length||t.solved!==(t.progress===Zr.length)||!Rm(n.turns)||n.solved!==Kh(n.turns,Nd)||!Rm(r.turns)||r.solved!==Kh(r.turns,Ud)?null:{chimes:{read:t.read,progress:t.progress,solved:t.solved},water:{read:n.read,turns:[...n.turns],solved:n.solved},stars:{read:r.read,turns:[...r.turns],solved:r.solved}}}function I0(i,e){return tc.has(e)&&i.lit.includes("tutorial")&&!!i.puzzles?.[tc.get(e).district]}function bR(i,e,{distance:t,visible:n}={}){const r=tc.get(e),s=r?.district,o=u=>({ok:!1,changed:!1,completed:!1,reward:0,message:u,district:s});if(!r)return o("这里没有可以操作的庭院机关。");if(typeof t!="number"||!Number.isFinite(t)||t<0||t>ba)return o("再走近一点，才能观察或转动这里的机关。");if(n!==!0)return o("绕到机关前面，先看清它的纹样。");if(!i.lit.includes("tutorial"))return o("先点亮出生小路上的春灯，再去探索这些庭院。");if(!I0(i,e))return o("这座庭院的机关还没有准备好。");const a=i.puzzles[s];if(e.endsWith("-clue")){const u=!a.read;return a.read=!0,{ok:!0,changed:u,completed:!1,reward:0,message:Gd[s].text,solved:a.solved,district:s,cue:u?"read":void 0}}if(a.solved)return{ok:!0,changed:!1,completed:!1,reward:0,message:`${Hd.get(s).name}的机关已经解开，春烛已领取。`,solved:!0,district:s};if(s==="chimes"){const u=e.slice(6),h=u===Zr[a.progress];return a.progress=h?a.progress+1:u===Zr[0]?1:0,a.solved=a.progress===Zr.length,{ok:!0,changed:!0,completed:a.solved,reward:a.solved?jr[s]:0,message:a.solved?`叶→月→花，三声完成，花开为终！风铃竹庭的春夜小调已奏响。获得 ${jr[s]} 支春烛，可以继续点灯了。`:h?`${SR[u]}风铃响了。已经接上 ${a.progress} 段回声。`:a.progress?"回声断开了，叶纹风铃又奏起第一声。接着想想短笺中的下一句。":"这次铃声没有接上。听听短笺里的顺序，再从第一声开始。",solved:a.solved,district:s,cue:a.solved?"solve-chimes":`chime-${u}`}}const l=P0[s].indexOf(e);a.turns[l]=(a.turns[l]+1)%4,a.solved=Kh(a.turns,s==="water"?Nd:Ud);const c=s==="water"?a.solved?"三段弯渠接通了！清水流进山茶池，水车转起来，池中的花也开放了。":`${r.label.replace("转动","")}转过了九十度。沿着两道开口，看看水能否接上下一段。`:a.solved?"星、日、花依次停在箭头下，三重星盘发出柔光，石园的星图完整了。":`${r.label.replace("转动","")}的箭头现在指向「${hT[a.turns[l]]}」。再看看窗格与另外两重星盘。`;return{ok:!0,changed:!0,completed:a.solved,reward:a.solved?jr[s]:0,message:a.solved?`${c}获得 ${jr[s]} 支春烛，可以继续点灯了。`:c,solved:a.solved,district:s,cue:`${a.solved?"solve":"turn"}-${s}`}}function xc(i){const e=i.puzzles||_c();return vi.map(t=>{const n=e[t.id],r=Gd[t.id],s=n.solved?"已解开":t.id==="chimes"?`${n.progress} / ${Zr.length} 段回声`:"机关尚未接通";return{id:t.id,name:t.name,read:n.read,solved:n.solved,reward:jr[t.id],...t.id==="chimes"?{progress:n.progress}:{turns:[...n.turns]},status:s,clue:n.read?r.text:null,hint:n.read?r.hint:`先看看${t.name}留下的短笺或石刻，记录庭院的线索。`}})}function L0(i,e){if(!i.lit.includes("tutorial"))return null;const t=i.puzzles||_c(),n=e?Hd.get(e):vi.find(l=>!t[l.id].solved);if(!n||t[n.id].solved)return null;const r=t[n.id],s=Gd[n.id];let o=`${n.id}-clue`;if(r.read)if(n.id==="chimes")o=`chime-${Zr[r.progress]}`;else{const l=n.id==="water"?Nd:Ud;o=P0[n.id][r.turns.findIndex((c,u)=>c!==l[u])]}const a={chimes:"让风铃回应短笺",water:"接通流向山茶池的水路",stars:"拼合三重星图"};return{id:o,stageId:`puzzle:${n.id}:${o}`,kind:"puzzle",label:r.read?a[n.id]:tc.get(o).label,objective:r.read?`解开${n.name}的机关`:`寻找${n.name}留下的线索`,hint:r.read?s.hint:`先看看${n.name}留下的短笺或石刻，记录庭院的线索。`,district:n.id,coarse:!0}}function vo(i){if(!i.lit.includes("tutorial")||i.lit.length>=Xn.length||Rr(i).available>0)return null;const e=L0(i);if(!e)return null;const t=jr[e.district],n=Hd.get(e.district).name;return{...e,objective:`循线索解开${n}的机关`,hint:`${e.hint}机关深处似乎藏着点灯的春火。`,reward:t,required:!0}}const D0=new Set(["009","005","003"]),Wd=new Set(Xn.map(i=>i.id)),N0=Xn.filter(i=>i.id!=="shrine").map(i=>i.id),Ou=i=>i*Math.PI/180;function TR(){const i=Ou(Jo.lat),e=Ou(Jo.lon),t=Ou(Jo.bearing),n=[Math.cos(i)*Math.sin(e),Math.sin(i),Math.cos(i)*Math.cos(e)],r=[-Math.sin(i)*Math.sin(e),Math.cos(i),-Math.sin(i)*Math.cos(e)],s=[Math.cos(e),0,-Math.sin(e)];return{normal:n,forward:r.map((o,a)=>o*Math.cos(t)+s[a]*Math.sin(t))}}function ma(i="009"){return{version:1,mode:"lantern",avatar:D0.has(i)?i:"009",player:TR(),lit:[],finaleSeen:!1,exploration:Vd(),puzzles:_c(),candleCredit:0,starterCandle:!1}}function ER(i,{distance:e,visible:t}={}){return i.starterCandle?{ok:!1,changed:!1,message:"春烛已经收好了。"}:!Number.isFinite(e)||e<0||e>ba||t!==!0?{ok:!1,changed:!1,message:"走近小路上的春烛，再伸手拾起。"}:(i.starterCandle=!0,{ok:!0,changed:!0,reward:1,message:"拾起一支春烛。把这缕春火，送进前面的春灯吧。"})}function ro(i,e){return!Wd.has(e)||i.lit.includes(e)?!1:e==="tutorial"?i.starterCandle===!0:!i.lit.includes("tutorial")||Rr(i).available<1?!1:e===On?i.exploration?.solved===!0:e!=="shrine"||N0.every(t=>i.lit.includes(t))&&i.exploration?.gate===!0}function U0(i,e,{distance:t,visible:n}={}){const r=o=>({ok:!1,message:o,finale:!1});if(!Wd.has(e))return r("没有找到这盏灯。");if(i.lit.includes(e))return r("这盏灯已经亮着。");if(typeof t!="number"||!Number.isFinite(t)||t<0||t>ba)return r("再走近一点，就能把灯点亮。");if(n!==!0)return r("绕到灯笼前面，再试一下吧。");if(!ro(i,e))return e==="tutorial"?r("先拾起出生小路上的春烛，再用它点亮春灯。"):i.lit.includes("tutorial")?Rr(i).available<1?r(vo(i)?.objective||"春烛不足，先解开庭院机关，获得春烛再继续点灯。"):r(e===On?"先沿旧照片走进树林，解开小祠前的石狐机关。":i.exploration?.gate?"先点亮小镇里的七盏灯，再来古樱下。":"先完成林中小祠的探索，读懂墙绘并打开侧门，再让七盏灯引你去古樱下。"):r("先点亮出生小路上的第一盏灯吧。");i.lit.push(e);const s=Xn.find(o=>o.id===e);return{ok:!0,message:e==="shrine"?"八盏灯都亮了，色彩正在回到整颗星球。":e==="tutorial"?"春烛引燃了第一盏春灯。竹庭深处传来风铃声，循声去看看吧。":`${s.label}亮了，街景正在恢复色彩。消耗 1 支春烛，剩余 ${Rr(i).available} 支。`,finale:e==="shrine"}}const Pm=i=>Array.isArray(i)&&i.length===3&&i.every(e=>typeof e=="number"&&Number.isFinite(e)),Fu=i=>Math.hypot(...i);function AR(i){try{if(typeof i!="string"||i.length>1e5)return null;const e=JSON.parse(i);if(!e||e.version!==1||e.mode!=="lantern"||!D0.has(e.avatar)||!Array.isArray(e.lit)||e.lit.length>Xn.length||e.lit.some(v=>typeof v!="string"||!Wd.has(v))||new Set(e.lit).size!==e.lit.length||typeof e.finaleSeen!="boolean"||e.lit.some(v=>v!=="tutorial")&&!e.lit.includes("tutorial")||e.lit.includes("shrine")&&!N0.every(v=>e.lit.includes(v))||e.finaleSeen&&!e.lit.includes("shrine"))return null;const t=yR(e.exploration,{lit:e.lit,legacy:!Object.hasOwn(e,"exploration")});if(!t)return null;const n=wR(e.puzzles,{legacy:!Object.hasOwn(e,"puzzles")});if(!n)return null;const r=Object.hasOwn(e,"starterCandle")?e.starterCandle:e.lit.includes("tutorial");if(typeof r!="boolean"||e.lit.includes("tutorial")&&!r)return null;const{earned:s,spent:o}=Rr({...e,puzzles:n,exploration:t,starterCandle:r}),a=Object.hasOwn(e,"candleCredit")?e.candleCredit:Math.max(0,o-s);if(!Number.isInteger(a)||a<0||a>e.lit.filter(v=>v!=="tutorial").length||s+a<o||!e.lit.includes("tutorial")&&(Object.values(n).some(v=>v.read||v.solved)||n.chimes.progress!==0||n.water.turns.some((v,g)=>v!==Zl[g])||n.stars.turns.some(v=>v!==0)))return null;const l=e.player;if(!l||!Pm(l.normal)||!Pm(l.forward))return null;const c=Fu(l.normal),u=Fu(l.forward);if(c<.5||c>1.5||u<.5||u>1.5)return null;const h=l.normal.map(v=>v/c),d=h.reduce((v,g,p)=>v+g*l.forward[p],0),f=l.forward.map((v,g)=>v-d*h[g]),m=Fu(f);return m<.1?null:{version:1,mode:"lantern",avatar:e.avatar,player:{normal:h,forward:f.map(v=>v/m)},lit:[...e.lit],finaleSeen:e.finaleSeen,exploration:t,puzzles:n,candleCredit:a,starterCandle:r}}catch{return null}}function RR(i){return JSON.stringify({version:1,mode:"lantern",avatar:i.avatar,player:i.player,lit:i.lit,finaleSeen:i.finaleSeen,exploration:i.exploration,puzzles:i.puzzles,candleCredit:i.candleCredit,starterCandle:i.starterCandle})}function CR(i){try{return AR((i??globalThis.localStorage).getItem(qg))}catch{return null}}function PR(i,e){try{return(e??globalThis.localStorage).setItem(qg,RR(i)),!0}catch{return!1}}const IR=new URL("audio/sakura-lanterns.mp3",E0).href,Bu=.85;function LR(i,e){let t=!1,n,r,s=!1,o,a=0;function l(){if(!t||i.state!=="running"||!n||o)return;const h=i.createBufferSource(),d=i.createGain(),f=i.currentTime;h.buffer=n,h.loop=!0,d.gain.setValueAtTime(0,f),d.gain.setTargetAtTime(Bu,f,.35),h.connect(d),d.connect(e);const m={source:h,gain:d,started:f};o=m,h.onended=()=>{h.disconnect(),d.disconnect(),o===m&&(o=null)},h.start(f,a)}function c(){if(!(r||s||!t||i.state!=="running")){if(n){l();return}r=fetch(IR).then(h=>{if(!h.ok)throw new Error(`Music request failed: ${h.status}`);return h.arrayBuffer()}).then(h=>i.decodeAudioData(h)).then(h=>{n=h,l()}).catch(h=>{s=!0,console.warn("背景音乐暂时无法载入，下次互动时重试。",h)}).finally(()=>{r=null})}}function u(){if(!o)return;const h=o,d=i.currentTime;a=(a+Math.max(0,d-h.started))%n.duration,o=null,h.gain.gain.cancelScheduledValues(d),h.gain.gain.setTargetAtTime(0,d,.025),h.source.stop(d+.15)}return{setActive(h){t=!!h,!t||i.state!=="running"?u():c()},retry(){s=!1,c()},duck(h=1.2){if(!o)return;const d=i.currentTime,f=o.gain.gain;f.cancelScheduledValues(d),f.setTargetAtTime(Bu*.32,d,.045),f.setTargetAtTime(Bu,d+h,.45)}}}function DR(i=location.search,e=document.cookie){const t=new URLSearchParams(i).get("playloopSound");if(t==="1"||t==="0")return t==="1";const n=e.match(/(?:^|;\s*)playloop_sound=([01])(?:;|$)/);return n?n[1]==="1":!0}function NR(){let i=DR(),e,t,n,r,s=!1,o=0;const a=new Set;function l(){r?.setActive(s&&i&&!document.hidden)}function c(){t&&t.gain.setTargetAtTime(i?.24:0,e.currentTime,.04),l()}function u(f,m=.15,v="sine",g=.22,p=0){if(!e||e.state!=="running"||!i)return;const M=e.currentTime+p,y=e.createOscillator(),_=e.createGain();y.type=v,y.frequency.setValueAtTime(f,M),_.gain.setValueAtTime(0,M),_.gain.linearRampToValueAtTime(g,M+.012),_.gain.exponentialRampToValueAtTime(1e-4,M+m),y.connect(_),_.connect(t),y.start(M),y.stop(M+m+.02),a.add(y),y.onended=()=>{a.delete(y),y.disconnect(),_.disconnect()}}async function h(){if(!e){const f=window.AudioContext||window.webkitAudioContext;if(!f)return;e=new f,t=e.createGain(),t.connect(e.destination),c(),r=LR(e,t);const m=e.createBuffer(1,e.sampleRate*3,e.sampleRate),v=m.getChannelData(0);let g=0;for(let y=0;y<v.length;y++)g=.985*g+(Math.random()*2-1)*.015,v[y]=g;n=e.createBufferSource(),n.buffer=m,n.loop=!0;const p=e.createBiquadFilter();p.type="lowpass",p.frequency.value=550;const M=e.createGain();M.gain.value=.24,n.connect(p),p.connect(M),M.connect(t),n.start()}e.state==="suspended"&&await e.resume().catch(()=>{}),l(),r?.retry()}const d={getEnabled:()=>i,setEnabled(f){i=!!f,document.cookie=`playloop_sound=${i?1:0}; Path=/; SameSite=Lax`,c(),window.dispatchEvent(new CustomEvent("sakura-sound",{detail:i}))}};return window.PlayloopAudio=d,document.addEventListener("visibilitychange",()=>{e&&document.hidden&&(l(),e.suspend().catch(()=>{}))}),{...d,unlock:h,setMusicActive(f){s=!!f,l()},tick(f,m=!1){f>o&&(o=f+7+Math.random()*10,m||(u(1650,.15,"sine",.04),u(2200,.13,"sine",.03,.17)))},play(f){if(r?.duck(f.startsWith("solve-")||f==="finale"?2.6:1.2),f.startsWith("chime-")){const m={"chime-leaf":659.25,"chime-moon":523.25,"chime-flower":783.99}[f]||659.25;u(m,.85,"sine",.18),u(m*2,.35,"sine",.045,.015)}else if(f==="solve-chimes")u(783.99,.85,"sine",.18),u(1567.98,.35,"sine",.045,.015),[1046.5,1318.5,1567.98].forEach((m,v)=>u(m,.9,"sine",.13,.65+v*.14));else if(f==="solve-fox")[1046.5,1318.5,1567.98].forEach((m,v)=>{const g=.48+v*.16;u(m,.95,"sine",.12,g),u(m*2,.32,"sine",.025,g+.012)});else if(f.startsWith("solve-"))[523.25,659.25,783.99,1046.5].forEach((m,v)=>u(m,.7,"sine",.14,v*.12));else if(f.startsWith("turn-"))u(170,.12,"triangle",.18),u(340,.14,"sine",.08,.06);else if(f==="light"||f==="finale")(f==="finale"?[523.25,659.25,783.99,1046.5,1318.5]:[659.25,783.99,1046.5]).forEach((v,g)=>u(v,f==="finale"?.8:.5,"sine",.16,g*.13));else if(f==="chop"||f==="till")u(f==="chop"?170:100,.14,"triangle",.45),u(85,.09,"sine",.2,.035);else if(f==="water")for(let m=0;m<6;m++)u(600+m*100,.08,"sine",.055,m*.055);else f==="buildHome"||f==="upgradeHome"?(u(220,.16,"triangle",.4),u(440,.2,"sine",.22,.08)):(u(523.25,.18),u(659.25,.2,"sine",.14,.09),(f==="harvest"||f==="sleep")&&u(783.99,.27,"sine",.13,.18))}}}function UR(i,{onInteract:e,onMenu:t,onRotate:n,onZoom:r,onShortcut:s=()=>{},isMenuOpen:o=()=>!1,canLockPointer:a=()=>!0}){const l=new Set,c=matchMedia("(pointer:coarse)"),u={x:0,z:0},h=new Map;let d=!1,f,m,v,g=!1,p=!1,M=!1;function y(){M=!0,document.pointerLockElement===i&&document.exitPointerLock()}function _(){if(!(c.matches||o()||!a()||p||document.pointerLockElement===i||!i.requestPointerLock)){M=!1,p=!0;try{i.requestPointerLock()?.catch(()=>{}).finally(()=>{p=!1})}catch{p=!1}}}document.addEventListener("pointerlockchange",()=>{const x=g;if(g=document.pointerLockElement===i,p=!1,E(),g&&(M||c.matches||o()||!a())){y();return}x&&!g&&!M&&!o()&&t("pause")}),document.addEventListener("pointerlockerror",()=>{p=!1}),document.addEventListener("mousemove",x=>{document.pointerLockElement!==i||c.matches||o()||!a()||n(x.movementX*.006,x.movementY*.004)});function A(){const x=v;v=null,d=!1,u.x=u.z=0,m&&(m.style.transform=""),f?.classList.remove("running"),x!=null&&f?.hasPointerCapture(x)&&f.releasePointerCapture(x)}function E(){l.clear(),A();const x=[...h.keys()];h.clear();for(const S of x)i.hasPointerCapture(S)&&i.releasePointerCapture(S)}window.addEventListener("keydown",x=>{if(/INPUT|TEXTAREA|SELECT/.test(x.target.tagName)||x.target.isContentEditable||x.isComposing||x.ctrlKey||x.metaKey||x.altKey)return;if(x.code==="Escape"){E(),y(),x.repeat||t("pause");return}const S={KeyH:"hint",KeyJ:"journal",KeyP:"pause"}[x.code];if(!c.matches&&S){x.preventDefault(),x.repeat||s(S);return}if(o()){E();return}["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(x.code)&&x.preventDefault(),l.add(x.code),!x.repeat&&(x.code==="KeyE"||x.code==="Space")&&e()}),window.addEventListener("keyup",x=>l.delete(x.code)),window.addEventListener("blur",()=>{E(),y()}),document.addEventListener("visibilitychange",()=>{E(),document.hidden&&y()}),c.addEventListener?.("change",()=>{E(),c.matches&&y()}),i.addEventListener("contextmenu",x=>x.preventDefault()),i.addEventListener("pointerdown",x=>{if(o()){E();return}const S=x.pointerType==="touch";if(!S){x.button===0&&_();return}S&&x.clientX<window.innerWidth/2||(i.setPointerCapture(x.pointerId),h.set(x.pointerId,{x:x.clientX,y:x.clientY,touch:S}))}),i.addEventListener("pointermove",x=>{if(o()){E();return}const S=h.get(x.pointerId);if(!S)return;const R=[...h.values()].filter(N=>N.touch).slice(0,2);if(S.touch&&R.length===2){const[N,F]=R,V=Math.hypot(N.x-F.x,N.y-F.y),H=R.includes(S)&&R.every(L=>L.x>=window.innerWidth/2)&&x.clientX>=window.innerWidth/2;S.x=x.clientX,S.y=x.clientY,H&&r((V-Math.hypot(N.x-F.x,N.y-F.y))*.018);return}(!S.touch||S.x>=window.innerWidth/2&&x.clientX>=window.innerWidth/2)&&n((x.clientX-S.x)*.006,(x.clientY-S.y)*.004),S.x=x.clientX,S.y=x.clientY});const w=x=>h.delete(x.pointerId);i.addEventListener("pointerup",w),i.addEventListener("pointercancel",w),i.addEventListener("lostpointercapture",w),i.addEventListener("wheel",x=>{x.preventDefault(),o()?E():r(x.deltaY*.009)},{passive:!1});function P(){f=document.querySelector("#joystick"),m=document.querySelector("#stick-knob");const x=R=>{if(o()){E();return}const N=f.getBoundingClientRect(),F=R.clientX-N.left-N.width/2,V=R.clientY-N.top-N.height/2,H=Math.hypot(F,V),L=N.width*.3,k=H>L?L/H:1;if(L<=0){A();return}const D=H/L;D>=.78?d=!0:D<=.65&&(d=!1),f.classList.toggle("running",d),u.x=D<=.08?0:F*k/L,u.z=D<=.08?0:V*k/L,m.style.transform=D<=.08?"":`translate(${F*k}px,${V*k}px)`};f.addEventListener("pointerdown",R=>{R.preventDefault(),!(o()||v!=null)&&(v=R.pointerId,f.setPointerCapture(v),x(R))}),f.addEventListener("pointermove",R=>{R.pointerId===v&&x(R)});const S=R=>{R.pointerId===v&&A()};f.addEventListener("pointerup",S),f.addEventListener("pointercancel",S),f.addEventListener("lostpointercapture",S)}return{clear:E,attachJoystick:P,coarse:c,requestPointer:_,releasePointer:y,get pointerLocked(){return document.pointerLockElement===i},read(){o()&&E();let x=Number(l.has("KeyD")||l.has("ArrowRight"))-Number(l.has("KeyA")||l.has("ArrowLeft"))+u.x,S=Number(l.has("KeyS")||l.has("ArrowDown"))-Number(l.has("KeyW")||l.has("ArrowUp"))+u.z;const R=Math.hypot(x,S);return R>1&&(x/=R,S/=R),{x,z:S,running:d||l.has("ShiftLeft")||l.has("ShiftRight")}}}}const OR=(i,e)=>1-Math.exp(-Math.max(0,i)*e),fl={minDistance:3,maxDistance:12,minPitch:.14,maxPitch:1.15},Im=(i,e,t)=>Math.max(e,Math.min(t,i));function FR(i){let e=new C(0,0,1),t=new C(0,-1,0);const n={distance:4.2,pitch:.3};let r=n.distance,s=n.pitch,o=n.distance,a=n.distance,l=!1;const c=new Rg,u=new C,h=new C;return{get forward(){return h},get distance(){return n.distance},get boom(){return a},reset(f,m){e.copy(f).normalize(),t.copy(Tt(f,m)).negate(),h.copy(t).negate(),l=!1},orbit(f,m){!Number.isFinite(f)||!Number.isFinite(m)||(t.applyAxisAngle(e,-f),t.copy(Tt(e,t)),n.pitch=Im(n.pitch+m,fl.minPitch,fl.maxPitch))},zoom(f){Number.isFinite(f)&&(n.distance=Im(n.distance+f,fl.minDistance,fl.maxDistance))},update(f,m,v=[]){const g=m.normal;t.copy(fa(t,e,g)),e.copy(g),u.copy(m.position).addScaledVector(g,1.12);const p=l?OR(f,8):1;r+=(n.distance-r)*p,s+=(n.pitch-s)*p;const M=t.clone().multiplyScalar(Math.cos(s)).addScaledVector(g,Math.sin(s)).normalize();c.set(u,M),c.near=.02,c.far=r+.24;const y=c.intersectObjects(v,!0)[0],_=y?Math.max(.12,Math.min(r,y.distance-.24)):r;return o=!l||_<o?_:o+(_-o)*p,i.position.copy(u).addScaledVector(M,o),i.up.copy(g),i.lookAt(u),h.copy(Tt(g,i.getWorldDirection(h))),a=i.position.distanceTo(u),l=!0,i.position}}}function BR(i,e=0){const t=Math.max(0,e-18);i.near=44+t,i.far=125+t}const Ft=$t,Lm=.35,kR=.25,zR=new Map(zh.map(i=>[i.id,i.name])),ku=Xn.map(i=>({...i,normal:qt(i.lat,i.lon)})),O0=new Map(gc.map(i=>[i.id,{...i,normal:qt(i.lat,i.lon)}]));O0.set(xr.id,{...xr,normal:qt(xr.lat,xr.lon)});const VR=new Map(pa.map(i=>[i.id,{...i,normal:qt(i.lat,i.lon)}])),HR=new Map(vi.map(i=>[i.id,i.name])),Dm=i=>i?`${i.kind||""}:${i.stageId||i.id}:${i.pointId||i.id}`:"";class GR{values=[];push(e){let t=this.values.length;for(this.values.push(e);t;){const n=t-1>>1;if(this.values[n].cost<=e.cost)break;this.values[t]=this.values[n],t=n}this.values[t]=e}pop(){const e=this.values[0],t=this.values.pop();if(this.values.length){let n=0;for(;n*2+1<this.values.length;){let r=n*2+1;if(r+1<this.values.length&&this.values[r+1].cost<this.values[r].cost&&r++,this.values[r].cost>=t.cost)break;this.values[n]=this.values[r],n=r}this.values[n]=t}return e}}function WR(i=[],e={}){let t,n=null,r=[],s=1,o=!1,a=null,l=null,c,u="";const h=new Map,d=w=>io(w,i,Lm,Ft);function f(w,P,x=Lm){const S=Math.max(1,Math.ceil(_t(w,P,Ft)/kR));for(let R=1;R<=S;R++)if(io(Wl(w,P,R/S),i,x,Ft))return!1;return!0}function m(){return t??=ob(d)}function v(w,P,x){const S=[];for(let R=0;R<P.length;R++){if(!x[R])continue;const N=w.distanceToSquared(P[R]);if(S.length===24&&N>=S[23].distance)continue;const F={id:R,distance:N},V=S.findIndex(H=>H.distance>N);V<0?S.push(F):S.splice(V,0,F),S.length>24&&S.pop()}return S.find(R=>f(w,P[R.id]))?.id??-1}function g(w,P,x){const S=Math.min(w,P)*x.length+Math.max(w,P);return h.has(S)||h.set(S,f(x[w],x[P])),h.get(S)}function p(w){const P=[w[0]];let x=0;for(;x<w.length-1;){let S=w.length-1;for(;S>x+1&&!f(w[x],w[S]);)S--;P.push(w[S]),x=S}return P}function M(w,P){if(f(w,P))return[w.clone(),P.clone()];const{nodes:x,open:S,adjacent:R}=m(),N=v(w,x,S);if(N<0)return null;const F=new Float64Array(x.length).fill(1/0),V=new Int32Array(x.length).fill(-1),H=new GR;F[N]=0,H.push({id:N,walked:0,cost:Math.max(0,_t(x[N],P,Ft)-1.7)});let L=-1;for(;H.values.length;){const D=H.pop();if(!(D.walked>F[D.id]+1e-7)){if(_t(x[D.id],P,Ft)<=1.7&&f(x[D.id],P,.03)){L=D.id;break}for(const G of R(D.id)){if(!S[G]||!g(D.id,G,x))continue;const q=D.walked+_t(x[D.id],x[G],Ft);q>=F[G]-1e-8||(F[G]=q,V[G]=D.id,H.push({id:G,walked:q,cost:q+Math.max(0,_t(x[G],P,Ft)-1.7)}))}}}if(L<0)return null;const k=f(x[L],P)?[P.clone()]:[];for(;L>=0;)k.push(x[L]),L=V[L];return k.push(w.clone()),k.reverse(),p(k)}function y(w,P){r=P||[],s=1,o=!P,a=w.clone(),l=w.clone()}function _(w,P){if(!d(P))return M(w,P);const x=Tt(P,new C(0,1,0)),S=new C().crossVectors(x,P).normalize(),R=[];for(const N of[1.25,1.65])for(let F=0;F<16;F++){const V=F*Math.PI/8,H=x.clone().multiplyScalar(Math.cos(V)).addScaledVector(S,Math.sin(V)),L=P.clone().multiplyScalar(Math.cos(N/Ft)).addScaledVector(H,Math.sin(N/Ft));d(L)||R.push(L)}R.sort((N,F)=>_t(w,N,Ft)-_t(w,F,Ft));for(const N of R){const F=M(w,N);if(F&&_t(F.at(-1),P,Ft)<=ba)return F}return null}function A(w,P,x){if(u=Dm(x),x){const R=x.pointId||x.id,N=ku.find(F=>F.id===R)||O0.get(R)||VR.get(R);if(N){const F=ku.some(H=>H.id===R),V=x.kind==="puzzle";n={...N,...x,id:R,stageId:x.stageId||x.id,kind:V?"puzzle":F?"lamp":"exploration",districtName:V?HR.get(x.district||N.district)||x.district:["tutorial","starter-candle"].includes(R)?"樱花小路":R==="photo"?"樱花住宅巷":"双生樱林 · 隐藏小祠",coarse:x.coarse??!["tutorial","photo"].includes(R)},y(P,_(P,n.normal));return}}const S=ku.filter(R=>ro(w,R.id));S.sort((R,N)=>_t(P,R.normal,Ft)-_t(P,N.normal,Ft));for(const R of S){const N=M(P,R.normal);if(N){n={...R,kind:"lamp",coarse:!1},y(P,N);return}}n=S[0]||null,y(P,null)}function E(w,P,x){const S=new C().crossVectors(P,x);if(S.lengthSq()<1e-12)return Math.min(_t(w,P,Ft),_t(w,x,Ft));S.normalize();const R=w.clone().addScaledVector(S,-w.dot(S));return R.lengthSq()<1e-12?Math.min(_t(w,P,Ft),_t(w,x,Ft)):(R.normalize(),R.dot(w)<0&&R.negate(),_t(P,R,Ft)+_t(R,x,Ft)<=_t(P,x,Ft)+1e-5?_t(w,R,Ft):Math.min(_t(w,P,Ft),_t(w,x,Ft)))}return{get targetId(){return n?.id??null},invalidate(){t=void 0,h.clear(),n=null,u=""},update(w,P,{revision:x=e.getRevision?.()??0,objective:S}={}){const R=P.clone().normalize();c!==x&&(c=x,t=void 0,h.clear(),n=null);const N=S===void 0?vo(w)||go(w):S;if((!n||Dm(N)!==u||!N&&!ro(w,n.id))&&A(w,R,N),!n)return null;if(o)_t(a,R,Ft)>2&&y(R,_(R,n.normal));else{const H=_t(l,R,Ft)>.3||_t(R,r[s],Ft)<.55;if(H){for(let D=r.length-1;D>s;D--)if(f(R,r[D])){s=D;break}l=R.clone()}let L=1/0;for(let D=Math.max(1,s);D<r.length;D++)L=Math.min(L,E(R,r[D-1],r[D]));let k=L>2;!k&&H&&(k=!f(R,r[s])),k&&y(R,_(R,n.normal))}const F=o?[]:[R.clone(),...r.slice(s).map(H=>H.clone())];let V=o?_t(R,n.normal,Ft):0;for(let H=1;H<F.length;H++)V+=_t(F[H-1],F[H],Ft);return{id:n.id,stageId:n.stageId,kind:n.kind,label:n.label,district:n.districtName||zR.get(n.district),distance:V,objective:n.objective,detail:n.objective,hint:n.hint,coarse:n.coarse,direction:Tt(R,o?n.normal:r[s]),waypoints:F,blocked:o}}}}function XR(i,e=()=>$t){const t=new Fe;t.name="next-light-guide",i.add(t);const n=new Ks;n.moveTo(-.24,-.28),n.lineTo(0,.34),n.lineTo(.24,-.28),n.lineTo(0,-.12),n.closePath();const r=new Wt({color:16769956,side:vt,transparent:!0,opacity:.94,depthWrite:!1}),s=new De(new uc(n),r);t.add(s);const o=new wn(new an(.065,0),new Wt({color:16766602}),18);o.frustumCulled=!1,o.count=0,t.add(o);const a=new Fe;t.add(a);const l=new De(new Qs(.57,.035,5,36),new Wt({color:16765056}));l.rotation.x=Math.PI/2,l.position.y=.1,a.add(l);const c=new De(new wd(.16,0),new Wt({color:16769956}));c.position.y=3.1,a.add(c);const u=new Rt,h=new Ye,d=new C(0,1,0);return{group:t,update({normal:f,direction:m,waypoints:v=[],target:g,visible:p=!0,coarse:M=!1},y){if(t.visible=p,!p||(s.visible=!!m&&!M,o.count=0,a.visible=!!g&&!M,g&&(a.position.copy(g.position),a.quaternion.setFromUnitVectors(d,g.normal),l.scale.setScalar(1+Math.sin(y*2.8)*.09),c.position.y=3.1+Math.sin(y*2)*.12,c.rotation.y=y*.7),!m))return;const _=Tt(f,m),A=f.clone().multiplyScalar(Math.cos(1.05/$t)).addScaledVector(_,Math.sin(1.05/$t)).normalize(),E=Tt(A,_),w=new C().crossVectors(E,A).normalize();if(h.makeBasis(w,E,A),s.quaternion.setFromRotationMatrix(h),s.position.copy(A).multiplyScalar(e(A)+.075),s.scale.setScalar(.95+Math.sin(y*3)*.08),M||v.length<2)return;let P=0,x=.65,S=0;for(let R=0;R<v.length-1&&S<18;R++){const N=R===0?f:v[R],F=v[R+1],V=_t(N,F);for(;x<=P+V&&S<18;){const H=Wl(N,F,Math.max(0,Math.min(1,(x-P)/Math.max(V,1e-4))));u.position.copy(H).multiplyScalar(e(H)+.12),u.scale.setScalar(.7+.3*Math.sin(y*4-S*.45)),u.updateMatrix(),o.setMatrixAt(S++,u.matrix),x+=.65}P+=V}o.count=S,o.instanceMatrix.needsUpdate=!0}}}const Xi=i=>String(i).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Nm={lantern:'<path d="M9 3h6M9 21h6M12 1v2m0 18v2M6 7c0-3 12-3 12 0v10c0 3-12 3-12 0Zm0 0h12M6 17h12M9 6v12m6-12v12"/>',settings:'<path d="m9 3-.5 2.1-1.7 1L4.7 5.5l-2 3.5 1.6 1.5v2L2.7 14l2 3.5 2.1-.6 1.7 1L9 20h4l.5-2.1 1.7-1 2.1.6 2-3.5-1.6-1.5v-2L19.3 9l-2-3.5-2.1.6-1.7-1L13 3Z"/><circle cx="11" cy="11.5" r="3"/>',candle:'<path d="M8 11h8v9H8Z" fill="currentColor" stroke="none"/><path d="M9 11v3c1 1 2 1 3 0v-3" stroke="#fff5e5"/><path d="M12 9c-5-1-1-5 0-7 0 3 4 5 0 7Z" fill="currentColor" stroke="none"/><path d="M5 22h14M8 20h8" stroke-width="1.8"/>',journal:'<path d="M4 4h5a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H4Zm16 0h-5a3 3 0 0 0-3 3v14a4 4 0 0 1 4-2h4Z"/><path d="M7 8h2m-2 4h2m6-4h2m-2 4h2"/>',hint:'<path d="M9 18h6m-5 3h4M8 13a6 6 0 1 1 8 0c-1 1-1 2-1 3H9c0-1 0-2-1-3Z"/>'},ko=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Nm[i]||Nm.lantern}</svg>`,pl=`<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor">${[0,72,144,216,288].map(i=>`<path d="M32 32C20 26 19 14 26 9l6 5 6-5c7 5 6 17-6 23Z" transform="rotate(${i} 32 32)"/>`).join("")}</g><circle cx="32" cy="32" r="3" fill="#fff5e8"/></svg>`;function F0(i){return i==="chimes"?`<svg viewBox="0 0 360 155" role="img" aria-label="面向风铃的敲响顺序：中间叶纹、右边月纹、左边花纹">
    <path d="M15 20q165 20 330 0" fill="none" stroke="#8c8870" stroke-width="2"/>
    <g fill="none" stroke="#9b8669" stroke-width="2"><path d="M67 23v14M180 31v6M293 23v14M67 80v23M180 80v23M293 80v23"/></g>
    <g fill="#e7d2ae" stroke="#9b8669" stroke-width="2"><path d="M40 80q2-43 27-43t27 43Z"/><path d="M153 80q2-43 27-43t27 43Z"/><path d="M266 80q2-43 27-43t27 43Z"/><rect x="57" y="103" width="20" height="27"/><rect x="170" y="103" width="20" height="27"/><rect x="283" y="103" width="20" height="27"/></g>
    <path d="M57 69q-3-16 19-17 0 20-19 17Zm2-2 13-11" fill="#91a18b" stroke="#657c65"/>
    <path d="M186 50a13 13 0 1 0 5 20 14 14 0 0 1-5-20Z" fill="#d7b478" stroke="#a68c63"/>
    <g fill="#c59691" transform="translate(293 61)"><circle cx="0" cy="-7" r="6"/><circle cx="7" cy="-2" r="6"/><circle cx="4" cy="6" r="6"/><circle cx="-4" cy="6" r="6"/><circle cx="-7" cy="-2" r="6"/><circle r="3" fill="#f0d9a8"/></g>
    <path d="M108 65h25m-6-5 6 5-6 5m94-5h25m-6-5 6 5-6 5" fill="none" stroke="#a58d69" stroke-width="2"/>
    <g fill="#736b56" text-anchor="middle" font-family="serif" font-size="13"><text x="67" y="148">一 · 叶纹 · 中</text><text x="180" y="148">二 · 月纹 · 右</text><text x="293" y="148">三 · 花纹 · 左</text></g>
  </svg>`:i==="water"?`<svg viewBox="0 0 360 165" role="img" aria-label="石刻水路图：从竹筒来水，经过上游、转角、池边三段弯渠，折向山茶池">
    <path d="M31 30h67v67h109v40" fill="none" stroke="#c8b79a" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M31 30h67v67h109v40" fill="none" stroke="#8dadaf" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#f2e7ce" stroke="#9a8c73" stroke-width="2"><circle cx="98" cy="30" r="14"/><circle cx="98" cy="97" r="14"/><circle cx="207" cy="97" r="14"/></g>
    <path d="M85 30h13v13m0 40v14h14m81 0h14v14" fill="none" stroke="#6e969e" stroke-width="7" stroke-linejoin="round"/>
    <ellipse cx="207" cy="142" rx="31" ry="12" fill="#96b6b1" stroke="#758d80"/>
    <g fill="#776e59" font-family="serif" font-size="12"><text x="12" y="13">竹筒来水</text><text x="122" y="32">上游</text><text x="39" y="103">转角</text><text x="230" y="101">池边</text><text x="250" y="146">山茶池</text></g>
    <path d="m49 24 8 6-8 6m43 20 6 8 6-8m43 35 8 6-8 6m54 17 6 8 6-8" fill="none" stroke="#f9f3df" stroke-width="2"/>
  </svg>`:`<svg viewBox="0 0 360 165" role="img" aria-label="星图记录：外环星纹、中环日纹、内环花纹转到固定箭头下">
    <circle cx="86" cy="85" r="70" fill="#f5e8c9" stroke="#a77b3c" stroke-width="1.5"/>
    <g transform="translate(86 85)" fill="none" stroke="#b58a47" stroke-width="13"><circle r="60"/><circle r="38"/><circle r="16"/></g>
    <g transform="translate(86 85)" fill="none" stroke="#355967" stroke-width="10"><circle r="60"/><circle r="38"/><circle r="16"/></g>
    <g fill="#d4b06b"><circle cx="26" cy="85" r="2"/><circle cx="146" cy="85" r="2"/><circle cx="86" cy="145" r="2"/></g>
    <rect x="73" y="12" width="26" height="71" rx="12" fill="#fff5df" stroke="#a77b3c" stroke-width="1.2"/>
    <path d="m86 5-5 8h10Z" fill="#654525"/>
    ${Ts("star",86,26,9.5)}
    ${Ts("sun",86,48,9.5)}
    ${Ts("flower",86,70,9.5)}
    <g fill="#fff5df" stroke="#d4b681"><rect x="172" y="20" width="174" height="34" rx="9"/><rect x="172" y="64" width="174" height="34" rx="9"/><rect x="172" y="108" width="174" height="34" rx="9"/></g>
    ${Ts("star",192,37,12)}
    ${Ts("sun",192,81,12)}
    ${Ts("flower",192,125,12)}
    <g fill="#514431" font-family="serif" font-size="15" font-weight="bold"><text x="215" y="43">外环 · 星</text><text x="215" y="87">中环 · 日</text><text x="215" y="131">内环 · 花</text></g>
    <text x="10" y="163" fill="#695334" font-family="serif" font-size="11">对准各环固定的箭头</text>
    <path d="M151 37h14m-13 44h13m-33 44h33" fill="none" stroke="#b58a47" stroke-width="1.2"/>
  </svg>`}function qR(i){return xc(i).filter(e=>e.read||e.solved).map(e=>`<article class="journal-clue">
    <small>${Xi(e.name)} · ${e.solved?"春火已寻回":"途中发现"}</small>
    ${e.read?`<figure class="puzzle-diagram">${F0(e.id)}<figcaption>${Xi(e.clue)}</figcaption></figure>`:"<p>机关已解开，春烛从庭院里飞出，续上了旅途中的灯火。</p>"}
  </article>`).join("")}function Um(){const i='<path d="M-13 18q-6-9-1-18l-5-14 13 7q6-3 12 0l13-7-5 14q5 9-1 18l-9 9Zm1-13 6 2m12-2-6 2M-4 16l4 3 4-3M-10 27l-5 19h30l-5-19"/>';return`<figure class="old-photo"><svg viewBox="0 0 520 260" role="img" aria-label="旧照片：双生樱旁的石阶通向小祠；左石狐望古樱，右石狐望溪流">
    <rect x="1" y="1" width="518" height="258" rx="4" fill="#e7dcc3" stroke="#b5a081"/>
    <path d="M0 205q90-25 170 0t180-4 170-6v65H0" fill="#c9c5a1"/>
    <path d="m76 211 12-95m-5 57-25-39m30 29 29-44m-4 92-10-96m7 47 24-32" stroke="#806c59" stroke-width="9" fill="none"/>
    <g fill="#c7a6a0" stroke="#ab8b86"><ellipse cx="60" cy="114" rx="34" ry="25"/><ellipse cx="94" cy="94" rx="39" ry="30"/><ellipse cx="131" cy="116" rx="35" ry="27"/></g>
    <path d="M100 240q65-28 77-61t41-39" stroke="#afa083" stroke-width="26" fill="none"/>
    <path d="m162 208 25 5m-18-20 25 7m-17-20 22 8m-13-21 18 8" stroke="#f2e8cf" stroke-width="4"/>
    <path d="m129 185 27-13-6 14m6-14-17-1" stroke="#9f745b" stroke-width="3" fill="none"/>
    <g stroke="#8d6857" fill="#ad8a72"><path d="M220 151V74h8v77m108 0V74h8v77M207 74h149v10H207m4-21q72 9 140 0v9H211Z"/></g>
    <path d="M264 121h35v39h-35Zm-8 0 26-18 26 18Z" fill="#a18c75" stroke="#776b5b"/>
    <path d="m394 170 4-98m-2 48-33-38m35 28 27-33" stroke="#806c59" stroke-width="12" fill="none"/>
    <g fill="#c5a19c"><ellipse cx="365" cy="75" rx="36" ry="22"/><ellipse cx="400" cy="58" rx="42" ry="30"/><ellipse cx="430" cy="80" rx="35" ry="25"/></g>
    <path d="M454 156q-45 26 1 48t-7 56" fill="none" stroke="#92aeb0" stroke-width="25"/>
    <g stroke="#726f61" stroke-width="2.3" fill="#aaa68e"><g transform="translate(238 179) scale(.7)">${i}</g><g transform="translate(326 179) scale(.7)">${i}</g></g>
    <g fill="#726d5d" font-family="serif" font-size="12"><text x="58" y="61">双生樱</text><text x="380" y="26">古樱</text><text x="456" y="147">溪流</text><text x="215" y="234">左狐</text><text x="310" y="234">右狐</text></g>
  </svg><figcaption>照片背面 · ${Xi(Qo.photo.text)}</figcaption></figure>`}function $R(i,e=()=>{}){document.querySelector("#app").innerHTML=`
    <div class="vignette"></div>
    <header id="hud" hidden>
      <section class="status-panel" aria-label="灯会进度与工具">
        <div class="top-actions"><div class="progress-card paper" aria-label="灯笼进度"><div>${ko("lantern")}<div class="progress-copy"><small>灯火已点亮</small><strong><span id="count">0</span><i>/</i>8</strong></div></div><div id="lamp-progress" role="progressbar" aria-label="点灯进度" aria-valuemin="0" aria-valuemax="8" aria-valuenow="0"></div></div><div id="candle-badge" class="candle-badge paper" aria-label="春烛余额">${ko("candle")}<div class="candle-copy"><small>春烛</small><strong><span id="candle-count">0</span><i>支</i></strong></div></div></div>
        <nav id="exploration-tools" class="paper" aria-label="探索手记、提示与设置" hidden><button data-action="journal" aria-keyshortcuts="J">${ko("journal")}<span>探索手记</span><kbd>J</kbd></button><button data-action="hint" aria-keyshortcuts="H">${ko("hint")}<span>提示</span><kbd>H</kbd></button><button data-action="pause" aria-label="暂停与设置" aria-keyshortcuts="P">${ko("settings")}<span>设置</span><kbd>P</kbd></button></nav>
      </section>
    </header>
    <div id="guidance-stack">
      <div id="toast" role="status" hidden></div>
      <button id="context" data-action="interact" disabled hidden><span class="key" aria-hidden="true">E</span><span id="context-text">点亮灯笼</span></button>
    </div>
    <button id="pointer-lock-prompt" class="paper" data-action="lockPointer" hidden>点击画面锁定鼠标 · 移动鼠标转镜头</button>
    <div id="desktop-help" hidden><span><kbd>WASD</kbd> 移动</span><span>鼠标转镜头</span><span><kbd>H</kbd> 提示</span><span><kbd>J</kbd> 手记</span><span><kbd>P / Esc</kbd> 设置</span></div>
    <div id="touch" hidden>
      <div id="joystick" aria-label="移动摇杆，轻推走路，拉远跑步"><div id="stick-knob"></div></div>
      <div id="camera-zoom" role="group" aria-label="镜头距离">
        <button data-action="zoomIn" aria-label="拉近镜头"><span aria-hidden="true">＋</span><small>拉近</small></button>
        <button data-action="zoomOut" aria-label="拉远镜头"><span aria-hidden="true">−</span><small>拉远</small></button>
      </div>
    </div>
    <section id="title-screen">
      <button id="title-sound" data-action="sound" type="button" aria-label="关闭声音" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z" fill="currentColor" stroke="none"/><g class="sound-waves" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></g><path class="sound-muted" d="m16 9 5 6m0-6-5 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>
      <div class="title-side"><div class="title-blossom">${pl}<span></span></div><h1>樱花灯会</h1><p class="title-poem">点一盏灯，染回一片春色。</p>
      <div class="choose-label" id="choose-label">选择同行的主角</div><div class="characters" role="group" aria-labelledby="choose-label">
        <button class="character selected" data-action="avatar" data-avatar="005" aria-pressed="true"><span class="portrait pink" aria-hidden="true"></span><strong>林清禾</strong><span class="selection-blossom">${pl}</span></button>
        <button class="character" data-action="avatar" data-avatar="003" aria-pressed="false"><span class="portrait blue" aria-hidden="true"></span><strong>苏小满</strong><span class="selection-blossom">${pl}</span></button>
        <button class="character" data-action="avatar" data-avatar="009" aria-pressed="false"><span class="portrait male" aria-hidden="true"></span><strong>周远</strong><span class="selection-blossom">${pl}</span></button>
      </div><button class="primary start" data-action="new">开启灯会 <span aria-hidden="true">→</span></button><button id="continue" class="continue" data-action="continue" hidden>继续旅程 →</button><div id="load-status" role="status"></div></div>
    </section>
    <div id="modal-backdrop" hidden><section class="dialog paper" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><header><h2 id="dialog-title"></h2><button class="close" data-action="close" aria-label="关闭">×</button></header><div id="dialog-content"></div></section></div>
    <div id="finale" hidden><div><h2>春色回来了，灯会开始了。</h2></div><button data-action="skipFinale">继续散步 <span>↗</span></button></div>
    <div id="orientation" hidden><span>↻</span><h2>把春夜横过来</h2><p>请横向握持手机，继续樱花小镇的散步。</p></div>
    <div id="fatal" class="paper" hidden></div>`;const t=d=>document.getElementById(d);let n=null,r="005",s=!0,o,a,l=!1;t("lamp-progress").innerHTML=Xn.map(d=>`<span data-lamp="${d.id}" title="${Xi(d.label)}"></span>`).join("");let c=-1/0;t("camera-zoom").addEventListener("pointerup",d=>{if(d.pointerType!=="touch")return;const f=d.target.closest("button[data-action]");if(!f||f.disabled)return;c=performance.now(),d.preventDefault();const m=f.getBoundingClientRect();d.clientX>=m.left&&d.clientX<=m.right&&d.clientY>=m.top&&d.clientY<=m.bottom&&i(f.dataset.action,{...f.dataset,avatar:r})}),t("camera-zoom").addEventListener("click",d=>{(d.pointerType==="touch"||d.detail>0&&performance.now()-c<700)&&(d.preventDefault(),d.stopPropagation())}),document.querySelector("#app").addEventListener("click",d=>{const f=d.target.closest("button[data-action]");!f||f.disabled||(f.dataset.action==="avatar"?(r=f.dataset.avatar,document.querySelectorAll(".character").forEach(m=>{m.classList.toggle("selected",m===f),m.setAttribute("aria-pressed",String(m===f))})):i(f.dataset.action,{...f.dataset,avatar:r}))}),t("modal-backdrop").addEventListener("click",d=>{d.target===t("modal-backdrop")&&i("close",{})}),t("modal-backdrop").addEventListener("keydown",d=>{if(d.code!=="Tab")return;const f=[...t("modal-backdrop").querySelectorAll("button:not(:disabled),input,select,a[href]")].filter(g=>g.offsetParent!==null);if(!f.length)return;const m=f[0],v=f.at(-1);d.shiftKey&&document.activeElement===m?(d.preventDefault(),v.focus()):!d.shiftKey&&document.activeElement===v&&(d.preventDefault(),m.focus())});function u(d,f,m){a=document.activeElement,n=d,t("dialog-title").textContent=f,t("dialog-content").innerHTML=m,e(),t("pointer-lock-prompt").hidden=!0,t("modal-backdrop").hidden=!1,document.querySelector(".dialog").scrollTop=0,t("context").hidden=!0,document.querySelector(".close").focus({preventScroll:!0})}const h={get modal(){return n},get titleVisible(){return s},get selectedAvatar(){return r},sound(d){t("title-sound").setAttribute("aria-pressed",String(d)),t("title-sound").setAttribute("aria-label",d?"关闭声音":"开启声音")},title(d=!1){h.close(),s=!0,l=!1,clearTimeout(o),t("toast").hidden=!0,t("title-screen").hidden=!1,t("continue").hidden=!d;for(const f of["hud","desktop-help","touch","context","finale","exploration-tools","pointer-lock-prompt"])t(f).hidden=!0;t("load-status").textContent=""},playing(d=!1){s=!1,t("title-screen").hidden=!0,t("hud").hidden=!1,t("exploration-tools").hidden=!1,t("desktop-help").hidden=d,t("touch").hidden=!d},close(){n=null,t("modal-backdrop").hidden=!0,a?.isConnected&&a.offsetParent!==null&&a.focus({preventScroll:!0})},pointerLock(d,f){t("pointer-lock-prompt").hidden=d||!f||s||l||!!n},showDialog:u,showPuzzleClue(d,f){const m=xc(d).find(v=>v.id===f);m?.read&&u("clue",m.name,`<p>你停下脚步，看见机关旁留下的一段旧日线索。</p><figure class="puzzle-diagram">${F0(m.id)}<figcaption>${Xi(m.clue)}</figcaption></figure><div class="journal-actions"><button class="primary" data-action="close">收好线索，继续探索</button></div>`)},showPhoto(){t("toast").hidden=!0,u("clue",Qo.photo.title,Um()+'<div class="journal-actions"><button class="primary" data-action="close">收好照片，继续探索</button></div>')},showJournal(d){t("toast").hidden=!0;const f=d.exploration||{},m=vo(d)||go(d),v=[["旧照片",f.photo],["双生樱",f.trail],["石狐机关",f.solved],["林间灯",d.lit.includes("garden-2")],["复色墙绘",f.mural],["竹篱捷径",f.gate]],g=f.photo?Um():'<p class="journal-empty">手记里还没有照片。点亮春灯后，去住宅巷门口看看那张泛黄的纸片。</p>',p=f.trail?`<div class="journal-clue"><small>双生樱下的发现</small><p>${Xi(Qo.trail.text)}</p></div>`:"",M=f.mural?`<div class="journal-clue"><small>墙绘显露的线索</small><p>${Xi(Qo.mural.text)}</p></div>`:"";u("journal","探索手记",`<div class="journal-progress">${v.map(([y,_])=>`<span class="${_?"found":""}">${_?"✓":"○"} ${y}</span>`).join("")}</div>${g}${p}${M}${qR(d)}<p class="journal-objective">${Xi(m?.objective||"林间旧路已经相通，继续探索小镇吧。")}</p><div class="journal-actions"><button class="primary" data-action="close">继续散步</button><button data-action="hint">提示</button></div>`)},showMenu(d=!0,f="auto"){const m={auto:"自动",low:"流畅",standard:"标准"}[f]||"自动";u("pause","稍歇片刻",`<div class="pause-grid"><button class="primary" data-action="close" style="grid-column:1/-1">继续散步</button><button data-action="sound">声音 · ${d?"开启":"关闭"}</button><button data-action="quality">画质 · ${m}</button><button data-action="help">散步手册</button><button data-action="restart">重新点灯</button></div><button class="text-button" data-action="toTitle">回到标题画面 →</button>`)},loading(d,f=!0){t("load-status").textContent=d,document.querySelectorAll("#title-screen button").forEach(m=>{m.disabled=f&&!!d})},toast(d,f=3200){t("toast").textContent=d,t("toast").hidden=!1,clearTimeout(o),o=setTimeout(()=>{t("toast").hidden=!0},f)},context(d,f=!0,m="互动"){t("context").hidden=!d||s||!!n||l,t("context-text").textContent=d||"",t("context").disabled=!d||!f||s||!!n||l,t("context").setAttribute("aria-label",d||m),t("context").classList.toggle("muted",!f)},orientation(d){t("orientation").hidden=!d},update(d){const f=d.lit.length,m=Rr(d);t("candle-count").textContent=m.available,t("candle-badge").setAttribute("aria-label",`春烛剩余 ${m.available} 支，每盏灯消耗 1 支`),t("candle-badge").classList.toggle("empty",f>0&&f<8&&m.available===0),t("count").textContent=f,t("lamp-progress").setAttribute("aria-valuenow",String(f)),document.querySelectorAll("[data-lamp]").forEach(v=>{v.classList.toggle("lit",d.lit.includes(v.dataset.lamp))})},finale(d){l=!!d,t("finale").hidden=!d,t("hud").hidden=d,t("exploration-tools").hidden=d||s;const f=document.body.classList.contains("coarse");t("touch").hidden=d||!f,t("desktop-help").hidden=d||f,d&&(t("context").hidden=!0,clearTimeout(o),t("toast").hidden=!0)},fatal(d){t("fatal").hidden=!1,t("fatal").innerHTML=`<h2>灯火暂时停了一下</h2><p>${Xi(d)}</p><p>请重新加载，继续保存的旅程。</p><button id="reload-game">重新加载</button>`,t("reload-game").onclick=()=>location.reload()}};return h}function jR(i){const e=["skyHaze","skyMid","skyTop"].map(a=>new Oe(et[a])),t=["nightHaze","nightMid","skyNight"].map(a=>new Oe(et[a])),n=["uHaze","uMid","uTop"],r={uHaze:{value:e[0].clone()},uMid:{value:e[1].clone()},uTop:{value:e[2].clone()},night:{value:0},horizonDrop:{value:0},chroma:{value:1}},s=new si({uniforms:r,side:yn,depthWrite:!1,fog:!1,vertexShader:`varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 uHaze,uMid,uTop;uniform float night,horizonDrop,chroma;varying vec3 ray;
      ${Vw()}
      void main(){
        vec3 r=normalize(ray);float h=r.y+horizonDrop,t=clamp(h*1.15+.02,0.,1.);
        vec3 sky=mix(uHaze,uMid,smoothstep(0.,.27,t));
        sky=mix(sky,uTop,smoothstep(.23,.86,t));
        vec3 painted=festivalHorizon(sky,atan(r.z,r.x),h,night);
        float lightness=dot(painted,vec3(.2126,.7152,.0722));
        gl_FragColor=vec4(mix(vec3(lightness),painted,chroma),1.);
      }`}),o=new De(new oi(260,40,24),s);return o.frustumCulled=!1,o.renderOrder=-100,i.add(o),{dome:o,update(a,l,c,u=0,h=1){o.position.copy(l),o.quaternion.copy(ir(a,Jw(a))),r.night.value=c,r.chroma.value=h,r.horizonDrop.value=Math.min(.5,Math.max(0,u-3)/132),n.forEach((d,f)=>r[d].value.copy(e[f]).lerp(t[f],c))}}}const Jh=new URLSearchParams(location.search).get("qa")==="1",B0=.6,k0={getItem(i){return localStorage.getItem(Jh?kh:i)},setItem(i,e){localStorage.setItem(Jh?kh:i,e)}},hn=NR(),qe=$R(Ll,()=>Dt?.releasePointer()),Zi=matchMedia("(pointer:coarse)");let He=ma(),un,kt=!1,Er=!1,El=!1,so=!1,gn,Rn,ln,ct,wr,z0,ei,nc,ic,Dt,Vn,$i,yc,Qh,Ht=null,er=-1/0,En=null,oo=0,ga=null,Ci=null,Qr=!1,Dn=null;const Xd=new Map(pa.map(i=>[i.id,i]));let Nn=0,V0=0,Om=-100,zs="auto",gr=null,Wn=null,Ut=null,ed=!1,zu="009",Al=.32;const ft=new C,xn=new C,qn=new C,td=new C(0,1,0),qo=new C(0,0,-1),Vu=new C,ao=new C,Fm=new C,Bm=new C,km=new C,H0=new Oe(16772557),YR=new Oe(15193329),G0=new Oe(14274530),ZR=new Oe(9932972),KR=new Oe(14210770),Rl=()=>CR(k0),zm=nn([710,741]),Vs=qt(zm.lat,zm.lon),Cr=new C,W0=new C,JR=new C(10,-17,52),X0=window.parent!==window&&new URLSearchParams(location.search).get("park")==="1",Hs=(i,e)=>{X0&&window.parent.postMessage({type:i,...e},location.origin)};window.addEventListener("message",i=>{!X0||i.source!==window.parent||i.origin!==location.origin||i.data?.type!=="sakura:leave"||(Un(),Dt?.releasePointer(),hn.setMusicActive(!1),Hs("sakura:closed"))});function QR(){if(!(kt&&!Er&&!Ut&&!so)){Qh.group.visible=!1;return}Nn-er>=.12&&(Ht=yc.update(He,ft,{revision:ct.navigationRevision,objective:q0()}),Bm.copy(ft),er=Nn);const e=Ht?[...ct.lamps,...ct.interactions].find(n=>n.id===Ht.id):null,t=!Ht?.coarse||oo>Nn&&ga===Ht?.stageId;Ht&&km.copy(fa(Ht.direction,Bm,ft)),Qh.update({normal:ft,direction:Ht?km:null,waypoints:Ht?.blocked||!t?[]:Ht?.waypoints,target:t?e:null,coarse:!t,visible:!Dn},Nn)}function Ai(){return Er||!!qe.modal||so||El||document.hidden}function Pi(){return!kt||Ai()||!!Ut}function Un(){if(!kt)return!1;He.player.normal=ft.toArray(),He.player.forward=xn.toArray();const i=PR(He,k0);return!i&&Nn-Om>15&&(qe.toast("暂时无法自动保存，离开页面后可能丢失进度。",6e3),Om=Nn),V0=Nn,i}function rc(){qn.copy(ft).multiplyScalar(ct.sampleRadius(ft)),un&&(un.root.position.copy(qn),un.root.quaternion.copy(ir(ft,xn)))}function e2(){if(ft.fromArray(He.player.normal).normalize(),xn.copy(Tt(ft,new C().fromArray(He.player.forward))),io(ft,ct.footprints)){const i=ma(He.avatar);ft.fromArray(i.player.normal),xn.fromArray(i.player.forward)}rc(),Vn.reset(ft,xn),qo.copy(Tt(ft)),td.copy(ft)}function qd(){return vi.filter(i=>!He.puzzles?.[i.id]?.solved).sort((i,e)=>_t(ft,qt(i.lat,i.lon))-_t(ft,qt(e.lat,e.lon)))[0]?.id||null}function t2(i){const e=Xn.find(t=>t.id===i)?.label||"灯笼";if(ro(He,i))return`用春烛点亮${e}`;if(i==="tutorial"&&!He.starterCandle)return"先拾起小路上的春烛";if(!He.lit.includes("tutorial"))return"先点亮小路春灯";if(Rr(He).available<1){const t=vo(He);return`春烛不足 · 通关${vi.find(r=>r.id===t?.district)?.name||"庭院"}获取春烛`}return i===On?"按照片解开石狐机关":"完成林间寻迹与七盏灯"}function q0(){if(!Ci)return;if(Dn){const t=vi.find(n=>n.id===Dn.district);return{id:`${t.id}-clue`,stageId:`puzzle:${t.id}:complete`,kind:"puzzle",label:`${t.name}已解开`,objective:`获得 ${xc(He).find(n=>n.id===t.id).reward} 支春烛，可以继续点灯了。`,hint:"春烛已收好，线索记入探索手记。继续沿着灯火散步吧。",district:t.id,coarse:!0}}const i=L0(He,Ci);if(i)return i;const e=vi.find(t=>t.id===Ci);return e?{id:`${e.id}-clue`,stageId:`puzzle:${e.id}:revisit`,kind:"puzzle",label:`重访${e.name}`,objective:"沿着小路，看看已经解开的庭院",hint:"循区域方向返回石刻旁，可以重看记录并欣赏庭院的变化。",district:e.id,coarse:!0}:void 0}async function Cl(i){if(!Er){Dt?.releasePointer(),Er=!0,qe.loading("正在走进樱花与灯火之间…"),await hn.unlock();try{const e=await _R({scene:Rn,avatar:i.avatar,textureAnisotropy:gn.capabilities.getMaxAnisotropy(),onProgress:t=>qe.loading(`正在准备旅人… ${Math.round(t*100)}%`)});un?.dispose(),un=e,He=i,kt=!0,Wn=null,Ut=null,Al=He.lit.length/8,ct.sync(He,{instant:!0}),ct.setFinale(He.lit.includes("shrine")?1:0),e2(),un.root.visible=!0,Dt.clear(),Qr=He.lit.includes("shrine"),Ci=Qr?qd():null,Dn=null,er=-1/0,Ht=null,oo=0,ga=null,yc.invalidate(),qe.close(),qe.finale(!1),qe.playing(Zi.matches),qe.update(He),qe.loading("",!1),Un(),He.lit.includes("shrine")&&!He.finaleSeen?Y0():qe.toast(He.lit.length?"灯火还在，继续散步吧。":"小路上留着一缕春火，走近拾起春烛吧。")}catch(e){console.error(e),qe.loading("",!1),qe.toast(e.message,6e3)}finally{Er=!1,Pl(),kt&&!Pi()&&!Ut&&Dt.requestPointer()}}}function $0(){if(!kt||Pi()||Wn||un?.busy)return null;let i=null,e=2.2;ao.copy(qn).addScaledVector(ft,1.15);for(const t of ct.lamps){if(He.lit.includes(t.id))continue;const n=_t(ft,t.normal,$t);n>e||!Dd(ao,t.focus,ct.obstacles)||(i=t,e=n)}return i}function ea(i){return ao.copy(qn).addScaledVector(ft,1.15),Dd(ao,i.focus,i.occluder?ct.obstacles.filter(e=>e!==i.occluder):ct.obstacles)}function sc(){const i=ct.interactions.find(e=>e.id==="mural");return He.lit.includes(On)&&i&&ct.colorRevival.sample(i.normal).amount>.95}function j0(){if(!kt||Pi()||Wn||un?.busy)return null;let i=null,e=2.2;const t=go(He);for(const n of ct.interactions){if(n.id==="starter-candle"){if(He.starterCandle)continue;const o=_t(ft,n.normal,$t);o<=e&&ea(n)&&(i=n,e=o);continue}const r=Xd.get(n.id);if(r&&He.puzzles?.[r.district]?.solved&&!n.id.endsWith("-clue")||n.id==="trail"&&He.exploration.trail||n.id.startsWith("fox-")&&He.exploration.solved||n.id==="mural"&&(!He.lit.includes(On)||He.exploration.mural)||n.id==="gate"&&He.exploration.gate)continue;const s=_t(ft,n.normal,$t);s>e||!ea(n)||["tutorial","starter-candle"].includes(t?.id)&&n.id!=="photo"||(i=n,e=s)}return i}function nd(){if(hn.unlock(),Ut){Ai()||$d();return}if(Pi()||Wn||un?.busy)return;const i=j0();if(i){if(i.id==="starter-candle"){Dt.clear();const r=ER(He,{distance:_t(ft,i.normal,$t),visible:ea(i)});r.ok&&(ct.sync(He),hn.play("discover"),Un(),er=-1/0),qe.toast(r.message);return}const t=Xd.get(i.id);if(t){const r=bR(He,i.id,{distance:_t(ft,i.normal,$t),visible:ea(i)});if(!r.ok){qe.toast(r.message);return}Dt.clear(),ct.sync(He),ct.expanded.feedback(r),er=-1/0,r.changed&&(r.cue&&hn.play(r.cue),Un()),Qr=!0,Dn?.district!==t.district&&(Dn=null),Ci=t.district,r.completed&&(Dn={district:t.district,elapsed:0},ct.candles.burst(i.focus,r.reward,i.id.startsWith("chime-")?0:.48)),i.id.endsWith("-clue")?qe.showPuzzleClue(He,t.district):!r.completed&&!r.cue?.startsWith("chime-")&&qe.toast(r.message,3500);return}if(i.id==="mural"&&!sc()){qe.toast("春色还在沿着墙面铺开，稍等片刻再看看。");return}const n=MR(He,i.id,{distance:_t(ft,i.normal,$t),visible:ea(i)});if((i.id!=="photo"||!n.ok)&&qe.toast(n.message,5e3),!n.ok)return;Dt.clear(),ct.sync(He),er=-1/0,n.changed&&(hn.play(i.id.startsWith("fox-")?n.completed?"solve-fox":"buildHome":"discover"),Un()),n.completed&&ct.candles.burst(i.focus,n.reward,.48),i.id==="photo"&&qe.showPhoto();return}const e=$0();if(!e){Dn||qe.toast((vo(He)||go(He))?.objective||"沿着小路寻找微光，走近灯笼就能点亮。");return}if(!ro(He,e.id)){qe.toast(U0(He,e.id,{distance:_t(ft,e.normal,$t),visible:!0}).message);return}Wn={lamp:e,elapsed:0},Dt.clear(),ct.startLight(e.id,qn.clone().addScaledVector(ft,1),B0)}function n2(){const i=Wn.lamp;Wn=null,ao.copy(qn).addScaledVector(ft,1.15);const e=U0(He,i.id,{distance:_t(ft,i.normal,$t),visible:Dd(ao,i.focus,ct.obstacles)});if(!e.ok){qe.toast(e.message);return}ct.sync(He),ct.burst(i.id),hn.play(e.finale?"finale":"light"),er=-1/0,qe.update(He),Un(),qe.toast(e.finale?"八盏灯都亮了，色彩正在回到 D 区。":e.message,3500),e.finale&&(Hs("sakura:completed"),Y0())}function Y0(){Dt.clear(),Dt.releasePointer(),$i.visible=!1,qe.context(null),qe.finale(!0),Ut={elapsed:0,from:qn.clone().addScaledVector(ft,14).addScaledVector(xn,-9),up:ft.clone()}}function $d(){Ut&&(Ut=null,He.finaleSeen=!0,ct.setFinale(1),qe.finale(!1),Vn.reset(ft,xn),Dt.clear(),Un(),Qr=!0,Ci=qd(),er=-1/0,qe.toast(Ci?"八灯齐亮，新的故事还在等你。去风铃竹庭、水庭和星园看看吧。":"八灯齐亮，三处庭院也已解开。沿着灯火，继续散步吧。",5500))}function i2(){const i=Nn*.1+.32;ln.position.set(Math.cos(i)*91,Math.sin(i)*83,40).add(Cr),ln.up.copy(Vs),ln.lookAt(W0)}function r2(){const i=bt.smoothstep(Ut.elapsed,0,5.8),e=qn.clone().lerp(Cr,i),t=Cr.clone().add(JR);ln.position.lerpVectors(Ut.from,t,i),ln.up.copy(Ut.up).lerp(Vs,i).normalize(),ln.lookAt(e),Ut.focusDepth=ln.position.distanceTo(e),ct.setFinale(Math.min(1,Ut.elapsed/3))}function s2(i){Al=bt.damp(Al,kt?He.lit.length/8:.32,1.8,Ai()?0:i);const e=Al,t=kt?ft:Vs,n=kt?qn:Cr;qo.copy(fa(qo,td,t)),td.copy(t),vb(ei,n,t,qo),ei.intensity=1.92-e*1.02,ei.color.copy(H0).lerp(YR,e),nc.position.copy(n).addScaledVector(t,25).addScaledVector(qo,-30),nc.intensity=.9-e*.25,ic.position.copy(t),ic.intensity=1.15-e*.35,BR(Rn.fog,kt?Ut?.focusDepth:ln.position.distanceTo(Cr));const r=kt?e:1;z0.update(t,ln.position,e,ln.position.dot(t)-n.dot(t),r),Rn.fog.color.copy(G0).lerp(ZR,e).lerp(KR,1-r),ct.setView(qn)}function Pl(){document.body.classList.toggle("coarse",Zi.matches),so=Zi.matches&&innerWidth<innerHeight,qe.orientation(so),Dt?.clear(),kt&&(document.querySelector("#touch").hidden=!!Ut||!Zi.matches,document.querySelector("#desktop-help").hidden=!!Ut||Zi.matches),Z0()}function Z0(){if(!gn)return;ln.aspect=innerWidth/innerHeight,ln.updateProjectionMatrix();const i=db(zs,Zi.matches);wr.pixelBudget=i.pixelBudget,wr.setSize(innerWidth,innerHeight),bb(wr.size.x,wr.size.y),gb(ei,i.shadowSize)}function Il(){kt&&!Er&&(Dt.clear(),qe.showMenu(hn.getEnabled(),zs))}async function Ll(i,e={}){if(i==="new"||i==="restart"){if(zu=i==="restart"?He.avatar:e.avatar||qe.selectedAvatar,i==="restart"&&(kt||Rl())){qe.showDialog("newConfirm","再走进一个春夜",'<p>重新开始会替换本次点灯进度。</p><div class="pause-grid"><button data-action="close">继续散步</button><button class="primary" data-action="confirmNew">重新开始</button></div>');return}return Cl(ma(zu))}if(i==="confirmNew")return Cl(ma(zu));if(i==="continue"){const t=Rl();if(t)return Cl(t);qe.toast("暂时没有有效的灯会存档，请开启新的春夜。");return}if(i==="close"){qe.close(),Dt?.clear(),kt&&!Pi()&&!Ut&&Dt?.requestPointer();return}if(i==="lockPointer"){Dt?.requestPointer();return}if(i==="interact"||i==="skipFinale")return nd();if(i==="sound"){hn.setEnabled(!hn.getEnabled()),qe.modal&&Il();return}if(kt){if(hn.unlock(),i==="zoomIn"||i==="zoomOut"){!Ai()&&!Ut&&Vn.zoom(i==="zoomIn"?-.7:.7);return}if(i==="journal"){Dt.clear(),qe.showJournal(He);return}if(i==="hint"){const t=Ci?q0():vo(He)||go(He);(qe.modal==="journal"||qe.modal==="clue")&&qe.close(),Dt.clear(),ga=Ht?.stageId,oo=Nn+20,qe.toast(t?.hint||"跟随方向前往下一盏灯，也可以自由探索其他街区。",7e3),!Pi()&&!Ut&&Dt.requestPointer();return}if(i==="pause")return Il();if(i==="quality")return zs=zs==="auto"?"low":zs==="low"?"standard":"auto",Z0(),Il();if(i==="help")return qe.showDialog("help","散步手册",'<div class="controls-guide"><p><strong>移动</strong>WASD / 方向键 · Shift 跑步</p><p><strong>镜头</strong>点击画面锁定鼠标 · 移动鼠标转镜头 · 滚轮缩放</p><p><strong>互动</strong>E / 空格</p><p><strong>工具</strong>H 提示 · J 探索手记 · P 设置 · Esc 暂停并释放鼠标</p><p><strong>触屏</strong>横屏使用摇杆，轻推走路、拉远跑步；画面右侧单指拖动转镜头、双指开合缩放，也可点击右下角「拉近／拉远」。点击底部中间的操作按钮互动。</p></div><p>在出生小路上拾起春烛，用它引燃第一盏春灯。风铃、石狐、水渠与星盘的故事藏在沿途，解开机关后，春烛会跃出并飞回身边。每点亮一盏灯消耗 1 支。</p><p>有春烛后，沿指引寻找旧照片，解开林间石狐机关。已经发现的线索会保存在「探索手记」。需要帮助时点击「提示」，临时显示精确路线。完成寻迹并点齐七盏灯后，前往神社点亮终灯。</p><p>进度自动保存在当前浏览器中。</p>');i==="toTitle"&&(Un(),un.cancelWork(),Wn=null,Ut=null,Dn=null,kt=!1,un.root.visible=!1,Dt.releasePointer(),qe.close(),qe.finale(!1),qe.title(!!Rl()),Dt.clear())}}function Dl(i){if(ed)return;requestAnimationFrame(Dl);const e=Math.min(.05,Math.max(0,(i-(Dl.last||i))/1e3));Dl.last=i,Nn+=e;try{let t=0;if((Pi()||Zi.matches)&&Dt.releasePointer(),qe.pointerLock(Dt.pointerLocked,!Zi.matches&&!Pi()&&!Ut),hn.setMusicActive(!Ai()),!Pi()){if(Wn)Wn.elapsed+=e,Wn.elapsed>=B0&&n2();else if(!un.busy){const n=Dt.read(),r=Tt(ft,Vn.forward),s=new C().crossVectors(r,ft).normalize();Vu.copy(s).multiplyScalar(n.x).addScaledVector(r,-n.z);const o=Math.min(1,Vu.length());if(o>1e-4){const a=lT(ft,xn,Vu.normalize(),o*(n.running?un.runSpeed:un.walkSpeed)*e,ct.footprints,{radius:$t,playerRadius:.28,sampleRadius:ct.sampleRadius});ft.copy(a.normal),xn.copy(a.forward),a.distance>1e-7&&(xn.lerp(Tt(ft,a.direction),1-Math.exp(-e*15)),xn.copy(Tt(ft,xn))),t=e?a.distance/e:0}}rc(),Nn-V0>5&&Un()}if(kt&&!Ai()?(un.update(e,t),ct.update(e,He),hn.tick(Nn,He.lit.length>=6),Dn&&(Dn.elapsed+=e,Dn.elapsed>=7&&(Dn=null,Qr=He.lit.includes("shrine"),Ci=Qr?qd():null,er=-1/0,oo=0,yc.invalidate()))):kt||ct.update(e,He),gr=$0(),En=j0(),En){const n=Xd.get(En.id),r=En.id==="starter-candle"||(n?I0(He,En.id):C0(He,En.id)&&(En.id!=="mural"||sc()));qe.context(En.id==="mural"&&!sc()?"等待墙绘恢复色彩":En.label,r,En.id.startsWith("fox-")||/^(water-[abc]|stars-(outer|middle|inner))$/.test(En.id)?"转动":En.id.startsWith("chime-")?"敲响":En.id==="starter-candle"?"拾取":En.id==="gate"?"开门":"查看"),$i.visible=!1}else if(gr){const n=ro(He,gr.id);qe.context(t2(gr.id),n,"点灯"),$i.visible=!0,$i.position.copy(gr.position).addScaledVector(gr.normal,.04),$i.quaternion.setFromUnitVectors(new C(0,0,1),gr.normal)}else qe.context(null),$i.visible=!1;kt?(Ut&&(Ai()||(Ut.elapsed+=e),Ut.elapsed>=8&&$d()),Ut?r2():Vn.update(Ai()?0:e,{position:qn,normal:ft,forward:xn},ct.obstacles)):(i2(),ln.updateMatrixWorld(),Fm.copy(Cr).project(ln)),un&&kt&&(un.root.visible=Ut?ln.position.distanceTo(qn)>1.6:Vn.boom>.8),s2(e),kt&&qe.update(He),QR(),ct.colorRevival.setTitlePreview(!kt,Fm.x*.5+.5,wr.size.x),gn.info.reset(),wr.render(),new URLSearchParams(location.search).has("perf")&&(document.title=`樱花灯会 · ${Math.round(1/(e||.016))} fps · ${gn.info.render.calls} draws`)}catch(t){ed=!0,Dt.releasePointer(),hn.setMusicActive(!1),console.error(t),Un(),qe.fatal(t.message),Hs("sakura:error")}}try{gn=new Ow({canvas:document.querySelector("#view"),antialias:!1,powerPreference:"high-performance"}),gn.setPixelRatio(1),gn.outputColorSpace=en,gn.toneMapping=Ki,gn.shadowMap.enabled=!0,gn.shadowMap.type=id,gn.info.autoReset=!1,Rn=new P_,Rn.fog=new gd(G0),ln=new Cn(47,innerWidth/innerHeight,.08,350),ei=new Uh(H0,1.92),ei.castShadow=!0,Object.assign(ei.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:.5,far:110}),ei.shadow.bias=-15e-5,ei.shadow.normalBias=.035,Rn.add(ei,ei.target),nc=new Uh(12831468,.85),Rn.add(nc),ic=new Dx(15920107,9928081,1.1),Rn.add(ic),qe.loading("正在准备樱花小镇…");const i=await ab();z0=jR(Rn),ct=wT(Rn,i),ct.sync(He,{instant:!0}),Cr.copy(Vs).multiplyScalar(ct.sampleRadius(Vs)),W0.copy(Cr).addScaledVector(Vs,8),qe.loading("",!1),yc=WR(ct.footprints),Qh=XR(Rn,ct.sampleRadius),ft.fromArray(He.player.normal),xn.fromArray(He.player.forward),rc(),$i=new De(new Ma(.7,.76,48),new Wt({color:16768922,transparent:!0,opacity:.8,depthWrite:!1,side:vt})),$i.visible=!1,Rn.add($i),wr=new yb(gn,Rn,ln),Vn=FR(ln),Dt=UR(gn.domElement,{isMenuOpen:()=>!!qe.modal||qe.titleVisible,canLockPointer:()=>kt&&!Pi()&&!Ut,onInteract:nd,onMenu:()=>qe.modal?Ll("close"):Il(),onShortcut:e=>{if(!(!kt||Er||Ut||El||so||document.hidden)){if(e==="journal"&&qe.modal==="journal"||e==="pause"&&qe.modal==="pause")return Ll("close");qe.modal&&!(e==="hint"&&["journal","clue"].includes(qe.modal))||Ll(e)}},onRotate:(e,t)=>{kt&&!Ai()&&!Ut&&Vn.orbit(e,t)},onZoom:e=>{kt&&!Ai()&&!Ut&&Vn.zoom(e)}}),Dt.attachJoystick(),window.addEventListener("keydown",()=>hn.unlock()),window.addEventListener("pointerdown",()=>hn.unlock()),window.addEventListener("resize",Pl),Zi.addEventListener("change",Pl),window.addEventListener("blur",()=>{El=!0,Dt.clear(),Un()}),window.addEventListener("focus",()=>{El=!1,Dt.clear()}),window.addEventListener("pagehide",()=>Un()),document.addEventListener("visibilitychange",()=>{document.hidden&&(Dt.clear(),Un())}),gn.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault(),ed=!0,hn.setMusicActive(!1),Un(),qe.fatal("图形暂时中断，灯火进度已尝试保存，请重新加载。")}),qe.sound(hn.getEnabled()),window.addEventListener("sakura-sound",()=>{const e=hn.getEnabled();qe.sound(e),Hs("sakura:sound",{enabled:e})}),qe.title(!!Rl()),Pl(),requestAnimationFrame(Dl),Hs("sakura:ready"),Jh&&(window.SakuraQA={get state(){return structuredClone(He)},get navigation(){return{footprints:ct.footprints.map(e=>({...e,normal:e.normal.toArray(),forward:e.forward.toArray()}))}},get info(){return{started:kt,loading:Er,busy:!!Wn||!!un?.busy,finale:!!Ut,modal:qe.modal,target:En?.id||gr?.id,explorationStep:go(He),navigationRevision:ct.navigationRevision,muralReady:!!sc(),activePuzzle:Ci,puzzleTour:Qr,candles:Rr(He),puzzles:xc(He),scenery:ct.expanded?.stats(),puzzleCelebration:Dn?.district||null,puzzleEffects:ct.expanded.feedbackState(),candleEffects:ct.candles.snapshot(),characterBusy:!!un?.busy,lightingElapsed:Wn?.elapsed||0,position:qn.toArray(),normal:ft.toArray(),forward:xn.toArray(),camera:ln.position.toArray(),cameraUp:ln.up.toArray(),cameraForward:Vn.forward.toArray(),cameraDistance:Vn.distance,cameraBoom:Vn.boom,view:"follow",guidance:Ht?{id:Ht.id,label:Ht.label,stageId:Ht.stageId,kind:Ht.kind,coarse:Ht.coarse,detailed:!Ht.coarse||oo>Nn&&ga===Ht.stageId,visibleWaypoints:!Ht.blocked&&(!Ht.coarse||oo>Nn&&ga===Ht.stageId)?Ht.waypoints.length:0,distance:Ht.distance,blocked:Ht.blocked,direction:Ht.direction.toArray(),waypoints:Ht.waypoints.map(e=>e.toArray())}:null,colorRevival:ct.colorRevival.snapshot(),foxfire:ct.exploration.foxfire.inspect(),orientationBlocked:so,draws:gn.info.render.calls,triangles:gn.info.render.triangles,lamps:ct.lamps.map(e=>({id:e.id,position:e.position.toArray(),focus:e.focus.toArray()})),interactions:ct.interactions.map(e=>({id:e.id,normal:e.normal.toArray(),position:e.position.toArray(),focus:e.focus.toArray()})),rendering:{quality:zs,scene:wr.size.toArray(),canvas:[gn.domElement.width,gn.domElement.height],shadowMap:ei.shadow.mapSize.toArray(),fog:{near:Rn.fog.near,far:Rn.fog.far}}}},async start(e="009"){await Cl(ma(e))},sampleColor(e,t){return ct.colorRevival.sample(qt(e,t))},teleport(e,t){ft.copy(qt(e,t)),xn.copy(Tt(ft)),rc(),Vn.reset(ft,xn)},interact:nd,skipFinale:$d,clearTestSave(){try{localStorage.removeItem(kh)}catch{}}})}catch(i){console.error(i),qe.fatal(i.message),Hs("sakura:error")}
