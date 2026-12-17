import * as T from '../../monster-rise/assets/three.module.js';
import { Builder, material, P } from './models.js';
import { districtScenery } from './district-scene.js';
import { districtHeight } from './district-terrain.js';
import { MOUNTAIN_MAP as map, TUTORIAL_MAP, perimeterRuns, sampleSurface } from './mountain-map.js';

const timber = '#a4774e', violet = '#b394e3';
const clamp01 = n => Math.max(0, Math.min(1, n));
const vertexMaterial = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
function coloredGroup(b) {
  const specs = b.bake(), count = specs.reduce((sum, spec) => sum + spec.geometry.attributes.position.count, 0);
  const positions = new Float32Array(count * 3), normals = new Float32Array(count * 3), colors = new Float32Array(count * 3);
  let offset = 0;
  for (const spec of specs) {
    positions.set(spec.geometry.attributes.position.array, offset);
    normals.set(spec.geometry.attributes.normal.array, offset);
    for (let i = 0; i < spec.geometry.attributes.position.count; i++) spec.material.color.toArray(colors, offset + i * 3);
    offset += spec.geometry.attributes.position.array.length;
    spec.geometry.dispose();
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new T.BufferAttribute(normals, 3));
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3));
  const mesh = new T.Mesh(geometry, vertexMaterial); mesh.receiveShadow = true;
  const group = new T.Group(); group.add(mesh);
  return group;
}
function custom(b, color, positions) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  if (!b.groups.has(color)) b.groups.set(color, []);
  b.groups.get(color).push(geometry);
}
function quad(b, color, a, c, d, e) {
  custom(b, color, [...a, ...c, ...d, ...a, ...d, ...e]);
}
function beam(b, color, a, c, radius = .09) {
  const delta = new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
  const rotation = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.clone().normalize()));
  b.add('cylinder', color, a.map((n, i) => (n + c[i]) / 2), [radius * 2, delta.length(), radius * 2], [rotation.x, rotation.y, rotation.z]);
}
function flagIcon(regionId, skull = false) {
  const b = new Builder(), ink = '#f8edc5', x = -.42;
  if (skull) {
    b.add('rough', ink, [x, .08, .035], [.23, .21, .06]);
    for (const side of [-1, 1]) b.add('box', '#645766', [x + side * .08, .1, .105], [.057, .065, .012]);
    for (let i = 0; i < 3; i++) b.add('box', ink, [x + (i - 1) * .066, -.13, .055], [.046, .07, .03]);
    for (const a of [-.6, .6]) b.add('box', ink, [x, -.27, .045], [.42, .046, .025], [0, 0, a]);
  } else {
    b.add('rough', ink, [x, .05, .035], [.2, .32, .04], [0, 0, -.4]);
    b.add('box', '#70835a', [x, -.02, .085], [.025, .5, .018], [0, 0, -.4]);
  }
  const segments = { camp: [0, 1, 2, 4, 5, 6], farm: [2, 5], water: [0, 2, 3, 4, 6], fort: [0, 2, 3, 5, 6] }[regionId];
  const bars = [[.55,.32,.34,.06],[.36,.17,.06,.24],[.74,.17,.06,.24],[.55,0,.34,.06],[.36,-.17,.06,.24],[.74,-.17,.06,.24],[.55,-.32,.34,.06]];
  for (const index of segments) { const [xx, yy, width, height] = bars[index]; b.add('box', ink, [xx, yy, .055], [width, height, .02]); }
  return coloredGroup(b);
}
function buildSentrySupport(b, surface) {
  const corners = surface.polygon.map(([x,z])=>[x,surface.height,z]);
  // Deck winding is upward, and the posts continue to the valley floor outside the road.
  quad(b,'#ba9868',corners[0],corners[1],corners[2],corners[3]);
  for(let i=0;i<4;i++) {
    const a=corners[i],c=corners[(i+1)%4];
    beam(b,'#806047',[a[0],a[1]-.1,a[2]],[c[0],c[1]-.1,c[2]],.085);
    beam(b,timber,[a[0],districtHeight(a[0],a[2])-.1,a[2]],[a[0],surface.height-.1,a[2]],.1);
  }
}
function graveTemplate(type) {
  const b = new Builder();
  if (type === 'giant') {
    b.add('box', '#8f9092', [0, .15, 0], [1.6, .3, 1.35]);
    b.add('box', '#666c71', [0, .68, 0], [1.15, .9, .9]);
    for (const x of [-.64, .64]) for (const z of [-.48, .48]) b.add('box', '#b8bbb1', [x, .7, z], [.19, 1.1, .19]);
    b.add('rough', '#929987', [0, 1.3, 0], [1.02, .28, .86]);
    b.add('rough', P.cream, [0, .8, .48], [.28, .3, .07]);
    for (const x of [-.1, .1]) b.add('box', P.dark, [x, .84, .548], [.07, .07, .012]);
  } else {
    b.add('box', '#878b8a', [0, .13, 0], [1.05, .25, .8]);
    b.add('box', '#969e99', [0, .65, 0], [.72, 1.02, .27]);
    b.add('rough', '#aeb7a8', [0, 1.15, 0], [.4, .25, .17]);
    b.add('rough', P.cream, [0, .72, .16], [.19, .22, .06]);
    for (const x of [-.075, .075]) b.add('box', P.dark, [x, .75, .221], [.049, .056, .009]);
    if (type === 'cone') {
      b.add('cone', '#ef9244', [0, 1.52, 0], [.66, .66, .66]);
      b.add('cylinder', P.cream, [0, 1.45, 0], [.42, .095, .42]);
    }
    if (type === 'football') {
      b.add('rough', '#af5548', [0, 1.12, .1], [.37, .22, .28]);
      b.add('box', '#cad0c0', [0, 1.02, .32], [.62, .05, .05]);
      for (const x of [-.26, .26]) b.add('box', '#cad0c0', [x, 1.1, .3], [.04, .2, .05]);
    }
  }
  b.add('rough', '#ba96e5', [0, .35, .22], [.12, .24, .025]);
  return coloredGroup(b);
}

function groundRing(mesh,x,z) {
  const normal = new T.Vector3(districtHeight(x-.5,z)-districtHeight(x+.5,z), 1,
    districtHeight(x,z-.5)-districtHeight(x,z+.5)).normalize();
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);
  mesh.position.set(x,districtHeight(x,z)+.08,z);
}
function territoryMarkers(group, worldMap) {
  const flags = worldMap.regions.map(region => {
    const pole = new T.Mesh(new T.CylinderGeometry(.045, .07, 3.9, 6), material(timber));
    pole.position.set(region.flag.x + 1, region.height + 1.95, region.flag.z); group.add(pole);
    const flag = new T.Mesh(new T.PlaneGeometry(2.2, 1.1), new T.MeshBasicMaterial({ color: violet, side: T.DoubleSide }));
    flag.position.set(region.flag.x + 2.1, region.height + 3.2, region.flag.z); group.add(flag);
    const leaf = flagIcon(region.id), skull = flagIcon(region.id, true); flag.add(leaf, skull);
    const ring = new T.Mesh(new T.RingGeometry(.8, 1.02, 20), new T.MeshBasicMaterial({ color: violet, side: T.DoubleSide, transparent: true, opacity: .65, depthWrite: false }));
    groundRing(ring,region.flag.x,region.flag.z); group.add(ring);
    return { region, flag, ring, leaf, skull };
  });
  const templates = Object.fromEntries(['normal', 'cone', 'football', 'giant'].map(type => [type, graveTemplate(type)]));
  const graves = worldMap.graveSlots.map(slot => {
    const marker = new T.Mesh(new T.RingGeometry(.72, .86, 24), new T.MeshBasicMaterial({ color: violet, side: T.DoubleSide, transparent: true, opacity: .7, depthWrite: false }));
    groundRing(marker,slot.x,slot.z); group.add(marker);
    const root = new T.Group(); root.position.set(slot.x, slot.y, slot.z); group.add(root);
    const variants = Object.fromEntries(Object.entries(templates).map(([type, template]) => {
      const object = template.clone(); object.visible = false; root.add(object); return [type, object];
    }));
    const glow = new T.Mesh(new T.ConeGeometry(.22, 1.8, 5), new T.MeshBasicMaterial({ color: '#c5a8ee', transparent: true, opacity: .22, depthWrite: false }));
    glow.position.set(slot.x, slot.y + 1, slot.z); glow.visible = false; group.add(glow);
    return { slot, marker, root, variants, glow };
  });
  function update(game, time) {
    for (const { region, flag, ring, leaf, skull } of flags) {
      const state = game.regionStates?.[region.id] || 'locked';
      const color = state === 'owned' ? violet : state === 'contested' ? '#e3c887' : '#8e9890';
      flag.material.color.set(color); ring.material.color.set(color);
      flag.rotation.z = Math.sin(time * 2 + region.height) * .055;
      ring.material.opacity = state === 'contested' ? .45 + Math.sin(time * 3) * .15 : .65;
      leaf.visible = state !== 'owned'; skull.visible = state === 'owned';
    }
    for (const { slot, marker, root, variants, glow } of graves) {
      const grave = (game.graves || []).find(g => g.slotId === slot.id || g.id === slot.id);
      marker.visible = game.regionStates?.[slot.regionId] === 'owned';
      root.visible = glow.visible = Boolean(grave);
      for (const [type, object] of Object.entries(variants)) object.visible = grave?.type === type;
      if (grave) {
        const total = grave.buildTime || grave.buildDuration || 8;
        const progress = grave.buildTimeLeft > 0 ? clamp01(1 - grave.buildTimeLeft / total) : 1;
        root.scale.set(1, .22 + progress * .78, 1);
        glow.material.opacity = grave.active ? .2 + Math.sin(time * 4) * .07 : .12;
        glow.scale.setScalar(grave.active ? 1 : .65);
        marker.material.color.set(grave.buildTimeLeft > 0 ? '#e9c589' : violet);
      } else marker.material.color.set(violet);
    }
  }
  return { flags, graves, update };
}

function buildWoodFence(b, layout) {
  const posts = new Set();
  const boards = [P.woodLight, '#b98350', '#d1a16e', timber];
  for (const [[ax, az], [bx, bz]] of perimeterRuns(layout)) {
    const length = Math.hypot(bx - ax, bz - az);
    const panels = Math.ceil(length / 2.4);
    const yaw = Math.atan2(az - bz, bx - ax);
    const gaps = Math.max(1, Math.round(length / panels / .47));
    let previous;
    for (let i = 0; i <= panels; i++) {
      const x = ax + (bx - ax) * i / panels, z = az + (bz - az) * i / panels;
      const y = districtHeight(x, z), key = `${x.toFixed(2)},${z.toFixed(2)}`;
      if (!posts.has(key)) {
        posts.add(key);
        b.add('picket', '#91613d', [x, y - .22, z], [.26, 1.37, .22], [0, yaw, 0]);
      }
      if (previous) {
        const [px, py, pz] = previous;
        for (const height of [.34, .71]) {
          beam(b, '#835b3c', [px, py + height, pz], [x, y + height, z], .07);
        }
        for (let j = 1; j < gaps; j++) {
          const sx = px + (x - px) * j / gaps, sz = pz + (z - pz) * j / gaps;
          const tone = (i + j) % boards.length;
          b.add('picket', boards[tone], [sx, districtHeight(sx, sz) - .12, sz],
            [.23, 1.05 + .025 * tone, .095], [0, yaw, 0]);
        }
      }
      previous = [x, y, z];
    }
  }
}

function stageScenery(scene, layout) {
  const group = new T.Group();
  group.add(districtScenery((x,z) => !sampleSurface(x,z,undefined,layout)));
  const b = new Builder();
  buildWoodFence(b, layout);
  for (const surface of layout.sentrySupports) buildSentrySupport(b, surface);
  for (const rock of layout.obstacles.filter(o=>o.kind==='rock')) {
    b.add('rough','#929685',[rock.x,rock.y+rock.height/2,rock.z],[rock.radius,rock.height/2,rock.radius]);
  }
  const staticGroup = coloredGroup(b);
  group.add(staticGroup);
  scene.add(group);
  return {group,staticGroup};
}

export function mountainEnvironment(scene) {
  const {group,staticGroup} = stageScenery(scene,map);
  const core = new T.Mesh(new T.IcosahedronGeometry(.48,1),new T.MeshBasicMaterial({color:'#ffda65'}));
  core.position.set(map.base.x,map.base.y+2.55,map.base.z);group.add(core);
  const pedestal=new Builder();pedestal.add('cylinder','#b4b59a',[map.base.x,map.base.y+.18,map.base.z],[3.8,.36,3.8]);pedestal.add('cylinder',P.stem,[map.base.x,map.base.y+1.1,map.base.z],[.36,1.9,.36]);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;pedestal.add('rough',P.light,[map.base.x+Math.sin(a)*.4,map.base.y+2.3,map.base.z+Math.cos(a)*.4],[.27,.53,.24],[0,a,-.22]);}group.add(pedestal.group());
  const coreArmor=new T.Group();coreArmor.position.copy(core.position);group.add(coreArmor);
  for(let i=0;i<3;i++) {
    const layer=new T.Group(), ring=new T.Mesh(new T.TorusGeometry(1.1-i*.23,.075,5,24),material(['#edcf83','#8db7a4','#cce8a5'][i]));ring.rotation.x=Math.PI/2;layer.add(ring);layer.rotation.x=(i-1)*.15;coreArmor.add(layer);
  }
  const { flags, graves, update: updateMarkers } = territoryMarkers(group, map);
  const barriers=map.roads.map(surface=>{
    const state=surface.regionId, x=surface.from.x,z=surface.from.z,y=surface.from.y;
    const nx=-(surface.to.z-z)/surface.length,nz=(surface.to.x-x)/surface.length;
    const gateBuild=new Builder();beam(gateBuild,'#705a51',[x+nx*surface.width/2,y+.75,z+nz*surface.width/2],[x-nx*surface.width/2,y+.75,z-nz*surface.width/2],.13);
    for(const side of[-1,1])beam(gateBuild,timber,[x+nx*surface.width/2*side,y,z+nz*surface.width/2*side],[x+nx*surface.width/2*side,y+1.6,z+nz*surface.width/2*side],.11);
    const gate=gateBuild.group();group.add(gate);return{state,gate};
  });
  function update(game,time) {
    updateMarkers(game,time);
    for (const {state,gate} of barriers) gate.visible = game.regionStates?.[state] === 'locked';
  }
  return {group,core,coreArmor,staticGroup,flags,graves,update};
}
export function tutorialEnvironment(scene) {
  const {group,staticGroup} = stageScenery(scene,TUTORIAL_MAP);
  return {group,staticGroup,...territoryMarkers(group,TUTORIAL_MAP)};
}
