const test=require('node:test');
const assert=require('node:assert/strict');
const {mountAscentVideo}=require('./ascent-video.js');
const {transferSec}=require('./watch.js');

function setup(){
  const video={
    currentTime:0,readyState:4,paused:true,
    setAttribute(){},removeAttribute(){delete this.src;},
    play(){this.paused=false;return Promise.resolve();},
    pause(){this.paused=true;},
    load(){this.currentTime=0;this.ended=false;},
    remove(){this.removed=true;}
  };
  const ownerDocument={createElement:()=>video};
  const film=mountAscentVideo({ownerDocument,querySelector:()=>({before(){}})},transferSec);
  return {film,video};
}

test('ascent clock follows decoded media through pause, seek and transfer',()=>{
  const {film,video}=setup();
  assert.ok(video.muted && video.playsInline);
  video.currentTime=11.2;
  assert.deepEqual(film.update(.1,true),{sec:11.2,visible:true,playing:true});
  assert.equal(film.update(.2,false).playing,false);
  assert.ok(video.paused);
  film.seek(56);
  assert.equal(film.update(0,false).sec,56);
  assert.equal(video.currentTime,56);
  film.update(.1,true);
  video.ended=true;
  assert.equal(film.update(.1,true).sec,transferSec);
  assert.ok(video.hidden && !video.src);
  assert.equal(film.update(.1,true),null);
  film.seek(0);
  assert.ok(video.src.endsWith('/assets/ascent.mp4'));
  film.update(0,true);
  film.dispose();
  assert.ok(video.removed && video.paused && !video.src);
});

test('a stalled stream falls back to 3D without counting time spent paused',()=>{
  const {film,video}=setup();
  video.readyState=0;
  film.seek(28);
  assert.equal(film.update(5,false).sec,28);
  assert.equal(film.update(2,true).visible,false);
  assert.equal(film.update(1.1,true),null);
  assert.ok(video.hidden && !video.src);
  film.seek(0);
  assert.equal(film.update(.1,true),null);
});

test('late play rejection after skipping cannot stop a replay',async ()=>{
  const {film,video}=setup();
  let reject;
  video.play=()=>new Promise((_,fail)=>{reject=fail;});
  film.update(0,true);
  film.stop();
  film.seek(0);
  reject(new Error('aborted'));
  await Promise.resolve();
  assert.ok(film.update(.1,false));
  video.error=new Error('decode failed');
  assert.equal(film.update(.1,true),null);
  assert.ok(video.hidden);
});

test('mobile film streams before download completes and ends at the transfer blackout',()=>{
  const fs=require('node:fs');
  const fd=fs.openSync(require.resolve('./assets/ascent.mp4'),'r');
  const header=Buffer.alloc(4096);
  try{fs.readSync(fd,header);}finally{fs.closeSync(fd);}
  assert.equal(header.toString('ascii',4,8),'ftyp');
  const movie=header.readUInt32BE(0);
  assert.equal(header.toString('ascii',movie+4,movie+8),'moov');
  const mvhd=movie+8;
  assert.equal(header.toString('ascii',mvhd+4,mvhd+8),'mvhd');
  assert.equal(header[mvhd+8],0);
  assert.equal(header.readUInt32BE(mvhd+24)/header.readUInt32BE(mvhd+20),transferSec);
});
