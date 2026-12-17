// Lens contours in the 1774 × 887 prop's coordinates, tucked just under its black rims.
const lensOutline =
  "M308 258 Q307 200 355 190 C424 171 581 166 677 193 Q739 207 727 269 " +
  "Q709 348 676 402 Q661 432 620 434 Q463 446 360 425 Q329 417 323 381 Z " +
  "M851 254 Q846 208 894 191 Q1066 155 1206 186 Q1257 193 1260 247 " +
  "Q1265 331 1241 394 Q1233 422 1198 426 Q1056 450 938 431 Q909 428 895 399 " +
  "Q862 338 851 276 Z";

function ease(start,end,value) {
  const t=Math.max(0,Math.min(1,(value-start)/(end-start)));
  return t*t*(3-2*t);
}

export function createSunglassesTransition(snapshot,overlay,prop) {
  let ctx, lenses, coating;

  function capture(scene) {
    if (!prop.naturalWidth || !scene.width || !scene.height) return false;
    ctx=overlay.getContext("2d");
    const source=snapshot.getContext("2d",{alpha:false});
    if (!ctx || !source) return false;
    // Match the scene aspect, but keep a fixed memory ceiling on high-DPI phones.
    const scale=Math.min(1,1600/Math.max(scene.width,scene.height));
    snapshot.width=overlay.width=Math.max(1,Math.round(scene.width*scale));
    snapshot.height=overlay.height=Math.max(1,Math.round(scene.height*scale));
    try {
      source.drawImage(scene,0,0,snapshot.width,snapshot.height);
      lenses??=new Path2D(lensOutline);
      coating=ctx.createLinearGradient(0,170,22,435);
      coating.addColorStop(0,"rgba(16,24,34,.72)");
      coating.addColorStop(.38,"rgba(67,83,101,.43)");
      coating.addColorStop(.53,"rgba(35,44,56,.56)");
      coating.addColorStop(1,"rgba(12,17,25,.65)");
      return true;
    } catch {
      return false;
    }
  }

  function draw(progress,entering) {
    const w=overlay.width,h=overlay.height;
    const lift=ease(0,.38,progress), turn=ease(.08,.58,progress), near=ease(.43,1,progress);
    const fit=Math.min(w/1320,h/650);
    const initialScale=fit*(.68+.24*lift);
    // Finish inside the right lens, so even the corners of a wide viewport clear its rim.
    const scale=initialScale+(Math.max(w/300,h/166)-initialScale)*near*near;
    ctx.clearRect(0,0,w,h);
    if (entering) ctx.drawImage(snapshot,0,0,w,h);
    ctx.save();
    ctx.translate(w*(.65-.15*lift),h*(1.48-.97*lift));
    ctx.rotate(-.32*(1-turn)+.12*Math.sin(near*Math.PI));
    ctx.transform(scale*(.70+.30*turn),0,scale*.16*(1-turn),scale,0,0);
    ctx.translate(-780-275*near,-302);
    if (entering) {
      ctx.globalCompositeOperation="destination-out";
      ctx.fill(lenses);
      ctx.globalCompositeOperation="source-over";
    } else {
      // On removal, only the glass still in front of the eye retains the virtual image.
      ctx.save();
      ctx.clip(lenses);
      ctx.resetTransform();
      ctx.drawImage(snapshot,0,0,w,h);
      ctx.restore();
    }
    ctx.globalAlpha=1-ease(.58,.99,progress);
    ctx.fillStyle=coating;
    ctx.fill(lenses);
    ctx.globalAlpha=1;
    ctx.drawImage(prop,0,0);
    ctx.restore();
  }

  function clear() {
    snapshot.width=snapshot.height=overlay.width=overlay.height=1;
    coating=null;
  }

  return {capture,draw,clear};
}
