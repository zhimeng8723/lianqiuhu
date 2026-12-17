import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial, Vector3, SRGBColorSpace } from 'three';
import { facadePigment, paneCoordinates, pavingShader, pigments, tileShader, wallHangingSites, windowShader } from '../festival-style.js';
import { campusAt, DISTRICT_BOUNDS, DISTRICT_SCALE, mapRadius, normalAt, toCampus, toPlan, WALK_BOUNDS } from '../district-layout.js';
import { sphereTangent } from '../sphere.js';
import { cel } from '../vendor/core/toon.js';
import { drawFestivalRoof } from './festival-roofs.js';
import { createPaintedWater } from './painted-water.js';

const assets = new URL('../../monster-rise/assets/', location.href);
const [left, top] = toCampus(DISTRICT_BOUNDS.slice(0, 2));
const [right, bottom] = toCampus(DISTRICT_BOUNDS.slice(2));
const insideMap = (x, z) => x >= left && x <= right && z >= top && z <= bottom;

function intersects(outline) {
  return Math.max(...outline.map(p => p[0])) >= left && Math.min(...outline.map(p => p[0])) <= right &&
    Math.max(...outline.map(p => p[1])) >= top && Math.min(...outline.map(p => p[1])) <= bottom;
}

function inFootprint(x, z, outline, margin) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [a, b] = outline[j], [c, d] = outline[i];
    const dx = c - a, dz = d - b, length = dx * dx + dz * dz;
    if (length > 0) {
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / length));
      if (Math.hypot(x - a - dx * t, z - b - dz * t) < margin) return true;
    }
    if ((b > z) !== (d > z) && x < a + dx * (z - b) / dz) inside = !inside;
  }
  return inside;
}

export function createDistrictGrid(isBlocked) {
  const [west, north, east, south] = WALK_BOUNDS;
  const step = 2.35, columns = Math.floor((east - west) / step) + 1, rows = Math.floor((south - north) / step) + 1;
  const nodes = Array.from({ length: columns * rows }, (_, i) => new Vector3(...normalAt(...toCampus([
    west + i % columns * step, north + Math.floor(i / columns) * step,
  ]))));
  const open = Uint8Array.from(nodes, n => !isBlocked(n));
  const neighbors = new Array(nodes.length);
  const offsets = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  function adjacent(i) {
    if (neighbors[i]) return neighbors[i];
    const col = i % columns, row = Math.floor(i / columns);
    return neighbors[i] = offsets.map(([x, z]) => [col + x, row + z])
      .filter(([x, z]) => x >= 0 && x < columns && z >= 0 && z < rows)
      .map(([x, z]) => z * columns + x);
  }
  return { nodes, open, adjacent };
}

export async function loadDistrictMap() {
  const [manifest, response] = await Promise.all([
    fetch(new URL('campus.json?v=festival-roofs-1', assets)).then(result => {
      if (!result.ok) throw new Error('无法载入 D 区场景索引。');
      return result.json();
    }),
    fetch(new URL('campus.bin.gz', assets)),
  ]);
  if (!response.ok || !response.body) throw new Error('无法载入 D 区场景模型。');
  const buffer = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const bytes = new DataView(buffer), { bounds, buildings, chunks } = manifest;
  const width = bounds.maxX - bounds.minX + 1, depth = bounds.maxZ - bounds.minZ + 1;
  const onMapBuildings = buildings.filter(building => intersects(building.outline));
  const buildingsInMap = onMapBuildings.map(building => {
    const { outline } = building;
    return { outline, minX: Math.min(...outline.map(p => p[0])), maxX: Math.max(...outline.map(p => p[0])),
      minZ: Math.min(...outline.map(p => p[1])), maxZ: Math.max(...outline.map(p => p[1])) };
  });

  function sample(x, z) {
    const u = x - bounds.minX, v = z - bounds.minZ, a = Math.floor(u), b = Math.floor(v);
    if (a < 0 || a >= width - 1 || b < 0 || b >= depth - 1) return null;
    const floor = (i, j) => bytes.getInt16((j * width + i) * 2, true);
    const nearest = floor(Math.round(u), Math.round(v));
    if (nearest === -32768) return null;
    const h = [floor(a, b), floor(a + 1, b), floor(a, b + 1), floor(a + 1, b + 1)];
    if (h.includes(-32768) || Math.max(...h) - Math.min(...h) > 140) return nearest / 100;
    const xMix = u - a, zMix = v - b;
    return ((h[0] * (1 - xMix) + h[1] * xMix) * (1 - zMix) + (h[2] * (1 - xMix) + h[3] * xMix) * zMix) / 100;
  }

  function blocked(x, z, margin) {
    const [px, pz] = toPlan(x, z), [west, north, east, south] = WALK_BOUNDS;
    if (px < west || px > east || pz < north || pz > south || sample(x, z) === null) return true;
    return buildingsInMap.some(({ outline, minX, maxX, minZ, maxZ }) =>
      x >= minX - margin && x <= maxX + margin && z >= minZ - margin && z <= maxZ + margin && inFootprint(x, z, outline, margin));
  }

  const footprint = { normal: new Vector3(0, 0, 1), forward: new Vector3(0, 1, 0), contact(normal, radius) {
    if (normal.z < .75) return new Vector3(1, 0, 0);
    const [x, z] = campusAt(normal), margin = radius / DISTRICT_SCALE;
    if (!blocked(x, z, margin)) return null;
    for (const step of [.38, .8, 1.45]) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const xx = x + dx * step, zz = z + dz * step;
      if (!blocked(xx, zz, margin)) return sphereTangent(normal, new Vector3(...normalAt(xx, zz)));
    }
    return sphereTangent(normal, this.normal);
  } };
  const sampleRadius = normal => mapRadius(sample(...campusAt(normal)) ?? 5.7);
  const water=createPaintedWater(onMapBuildings,[left,top,right,bottom]);

  function attach(group,plantRoofTree) {
    const material = cel({ color: 0xffffff, bands: 3, vertexColors: true, side: DoubleSide, cache: false });
    const glass = new MeshBasicMaterial({side: DoubleSide});
    glass.onBeforeCompile = shader => {
      shader.vertexShader='attribute vec3 festivalPane; varying vec3 pane;\n'+shader.vertexShader
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n pane=festivalPane;');
      shader.fragmentShader='varying vec3 pane;\n'+windowShader()+'\n'+shader.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb=festivalWindow(pane.xy,floor(pane.z+.5));');
    };
    glass.customProgramCacheKey = () => 'festival-fret-window';
    function patterned(color,source,effect){
      const paint=cel({color,side:DoubleSide,cache:false}), toonHook=paint.onBeforeCompile;
      paint.onBeforeCompile=function(shader,renderer){
        toonHook.call(this,shader,renderer);
        shader.vertexShader='attribute vec2 paintChart; varying vec2 chart;\n'+shader.vertexShader
          .replace('#include <begin_vertex>', '#include <begin_vertex>\n chart=paintChart;');
        shader.fragmentShader='varying vec2 chart;\n'+source+'\n'+shader.fragmentShader
          .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*='+effect+'(chart);');
      };
      paint.customProgramCacheKey=()=>effect;
      return paint;
    }
    const paving=patterned(pigments.paving,pavingShader(),'stoneWash'),tile=patterned(pigments.tile,tileShader(),'tileWash');
    const occluders = [], tint = new Color();
    let offset = width * depth * 2;
    for (const { key, triangles } of chunks) {
      const [kind, col, row] = key.split('/'), a = Number(col), b = Number(row);
      const onMap = kind === 'building' ? intersects(buildings[a].outline) :
        a * 48 <= right && (a + 1) * 48 >= left && b * 48 <= bottom && (b + 1) * 48 >= top;
      if (!onMap) { offset += triangles * 21; continue; }
      const positions = [], colors = [], windows = [], panes = [], stones = [], chart = [], waves=[];
      for (let i = 0; i < triangles; i++, offset += 21) {
        const points = [0, 6, 12].map(start => [0, 2, 4].map(axis => bytes.getInt16(offset + start + axis, true) / 16));
        if (kind !== 'building' && !insideMap(points.reduce((sum, p) => sum + p[0], 0) / 3, points.reduce((sum, p) => sum + p[2], 0) / 3)) continue;
        const r=bytes.getUint8(offset+18)/255, g=bytes.getUint8(offset+19)/255, blue=bytes.getUint8(offset+20)/255;
        let isWindow=false,isPaving=false;
        if(kind==='building'){
          const [[x,y,z],[u,v,w],[l,m,n]]=points;
          const face=new Vector3((v-y)*(n-z)-(w-z)*(m-y),(w-z)*(l-x)-(u-x)*(n-z),(u-x)*(m-y)-(v-y)*(l-x)).normalize();
          // The compact campus file retains glass as cool blue-green faces.
          isWindow=Math.abs(face.y)<.55 && blue>r*1.16 && g>r*1.10 && r<.56;
          if(isWindow)for(const uv of paneCoordinates(points,face.x,face.z))panes.push(...uv);
          else tint.setHex(facadePigment(pigments,r,g,blue,Math.abs(face.y)>.76 && y>10));
        }else if(bytes.getUint8(offset+18)===75 && bytes.getUint8(offset+19)===147 && bytes.getUint8(offset+20)===156){
          for(const [x,y,z] of points)waves.push(...normalAt(x,z).map(axis=>axis*mapRadius(y)));
          continue;
        }else{
          // Sidewalk pigments from the lit campus bake retain their channel ratios.
          isPaving=r>.68 && r<.82 && g/r>.935 && g/r<.99 && blue/r>.866 && blue/r<.927
            && points.every(p=>Math.abs(p[1]-points[0][1])<.48);
          tint.setRGB(r,g,blue,SRGBColorSpace);
        }
        for (const [x, y, z] of points) {
          const radius = mapRadius(y);
          (isWindow?windows:isPaving?stones:positions).push(...normalAt(x,z).map(value=>value*radius));
          if(isPaving)chart.push(x,z);
          else if(!isWindow)colors.push(tint.r,tint.g,tint.b);
        }
      }
      for(const [vertices,attribute,size,values,finish] of [[positions,'color',3,colors,material],[windows,'festivalPane',3,panes,glass],[stones,'paintChart',2,chart,paving],[waves,null,0,null,water.material]]){
        if(!vertices.length)continue;
        const geometry=new BufferGeometry();
        geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));
        if(attribute)geometry.setAttribute(attribute,new Float32BufferAttribute(values,size));
        geometry.computeVertexNormals();
        const mesh=new Mesh(geometry,finish);mesh.name='district-d/'+key+'/'+attribute;
        mesh.receiveShadow=finish!==glass;mesh.castShadow=kind==='building';group.add(mesh);
        if(kind==='building')occluders.push(mesh);
      }
    }
    // Nearby roofs share draw calls and a culling volume on the curved map.
    const roofCells=new Map();
    for(const site of manifest.festivalRoofs || []){
      const [x,z]=site.outline[0],key=Math.floor(x/96)+','+Math.floor(z/96);
      if(!roofCells.has(key))roofCells.set(key,new Map());
      const batches=roofCells.get(key);
      drawFestivalRoof(site,(kind,...vertices)=>{
        const finish=kind==='tile'?tile:kind==='paving'?paving:material;
        if(!batches.has(finish))batches.set(finish,{pos:[],paint:[]});
        const {pos,paint}=batches.get(finish);
        if(finish===material)tint.setHex(pigments[kind]);
        for(const [x,y,z,u,v] of vertices){
          pos.push(...normalAt(x,z).map(axis=>axis*mapRadius(y)));
          if(finish===material)paint.push(tint.r,tint.g,tint.b);
          else if(finish===tile)paint.push(u,v);
          else paint.push(x,z);
        }
      },plantRoofTree);
    }
    for(const [key,batches] of roofCells)for(const [finish,{pos,paint}] of batches){
      const geo=new BufferGeometry(),colored=finish===material;
      geo.setAttribute('position',new Float32BufferAttribute(pos,3));
      geo.setAttribute(colored?'color':'paintChart',new Float32BufferAttribute(paint,colored?3:2));
      geo.computeVertexNormals();
      const roof=new Mesh(geo,finish);roof.name='festival-roof/'+key;
      roof.castShadow=roof.receiveShadow=true;group.add(roof);occluders.push(roof);
    }
    return occluders;
  }
  return { attach, footprint, sampleRadius, water, hangings:buildings.flatMap(wallHangingSites) };
}
