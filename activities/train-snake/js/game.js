/* 方块小火车 —— 在立方体的六个面收集小火车头 */
(function () {
  'use strict';
  const T = window.THREE;
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;
  const Cube = window.Cube;
  const SFX = window.GameAudio;
  const RB = window.RoundedBox.create;

  const N = Cube.N;
  const HALF = N / 2;          // cube half size
  const TILE_TOP = 3.14;       // top surface of the tiles
  const RIDE_H = 3.54;         // snake body centre height
  const RIDE_R = 1.0;          // how softly the snake bends over cube edges
  const START_LEN = 4;
  const BASE_SPEED = 4;        // cells per second
  const MAX_SPEED = 9;

  const PALETTE = {
    body: '#FFFFFF',
    faces: [
      ['#9FEBCB', '#C6F6E1'], // +x mint
      ['#9FD3FF', '#CBE9FF'], // -x sky
      ['#FFDD85', '#FFEBA9'], // +y lemon
      ['#FFC094', '#FFD8BB'], // -y peach
      ['#FFA8C6', '#FFC8DB'], // +z pink
      ['#BDA8FF', '#D8CBFF']  // -z lilac
    ],
    star: '#FFD15C'
  };

  // ---------- small helpers ----------
  function V() { return new T.Vector3(); }
  const _v1 = V(), _v2 = V(), _v3 = V(), _p = V(), _inner = V(), _d = V();
  const _right = V(), _up = V(), _fwd = V(), _n = V(), _t = V();
  const _fv = V();        // scratch for frameQ only
  const _m = new T.Matrix4();
  const _q = new T.Quaternion();
  const _q2 = new T.Quaternion();
  const _target = new T.Quaternion();
  const ZERO = new T.Vector3(0, 0, 0);
  const UP = new T.Vector3(0, 1, 0);
  const clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  const easeOutBack = function (k) { const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const sameDir = function (a, b) { return a[0] === b[0] && a[1] === b[1] && a[2] === b[2]; };
  const cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };

  function cellPos(cell, h, out) {
    out = out || V();
    out.set(cell.c[0] * 0.5, cell.c[1] * 0.5, cell.c[2] * 0.5);
    out.x += cell.n[0] * (h - HALF);
    out.y += cell.n[1] * (h - HALF);
    out.z += cell.n[2] * (h - HALF);
    return out;
  }
  function ridePos(cell) {
    if (!cell.ride) cell.ride = cellPos(cell, RIDE_H);
    return cell.ride;
  }

  // ---------- renderer / scene ----------
  const canvas = document.getElementById('scene');
  const renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const gradientMap = (function () {
    const tex = new T.DataTexture(new Uint8Array([128, 184, 228, 255]), 4, 1, T.RedFormat);
    tex.minFilter = T.NearestFilter;
    tex.magFilter = T.NearestFilter;
    tex.needsUpdate = true;
    return tex;
  })();
  function toon(color, extra) {
    return new T.MeshToonMaterial(Object.assign({ color: color, gradientMap: gradientMap }, extra || {}));
  }

  const scene = new T.Scene();
  scene.background = new T.Color(0xf5f5f1);

  const camera = new T.PerspectiveCamera(32, 1, 0.1, 400);
  const hemi = new T.HemisphereLight("#ffffff", "#b9c6f5", 0.7);
  const sun = new T.DirectionalLight("#ffffff", 0.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -5.6; sc.right = 5.6; sc.top = 5.6; sc.bottom = -5.6; sc.near = 1; sc.far = 60;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(hemi, sun, sun.target);

  const world = new T.Group();
  scene.add(world);

  // ---------- cube board ----------
  const cube = new T.Mesh(RB(6, 6, 6, 0.2, 2, 3), toon(PALETTE.body));
  cube.castShadow = true;
  cube.receiveShadow = true;
  world.add(cube);

  const tiles = new T.InstancedMesh(RB(0.86, 0.2, 0.86, 0.07, 1, 2), toon('#ffffff'), Cube.allCells.length);
  tiles.castShadow = true;
  tiles.receiveShadow = true;
  (function buildTiles() {
    const m4 = new T.Matrix4();
    const q = new T.Quaternion();
    const one = new T.Vector3(1, 1, 1);
    const a = V(), n = V(), z = V(), pos = V(), col = new T.Color();
    Cube.allCells.forEach(function (cell, idx) {
      a.fromArray(cell.face.a);
      n.fromArray(cell.n);
      z.crossVectors(a, n);
      m4.makeBasis(a, n, z);
      q.setFromRotationMatrix(m4);
      cellPos(cell, HALF + 0.04, pos);
      m4.compose(pos, q, one);
      tiles.setMatrixAt(idx, m4);
      const pal = PALETTE.faces[cell.face.id];
      col.set(pal[(cell.i + cell.j) % 2]);
      tiles.setColorAt(idx, col);
    });
    tiles.instanceMatrix.needsUpdate = true;
    if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
  })();
  world.add(tiles);

  // Merge the repeated parts once. Each carriage then costs one mesh per render pass.
  function trainGeometry(isCab) {
    const positions = [], normals = [], colors = [];
    function part(shape, color, x, y, z) {
      const mesh = shape.index ? shape.toNonIndexed() : shape;
      mesh.translate(x, y, z);
      const p = mesh.attributes.position, n = mesh.attributes.normal;
      const paint = new T.Color(color);
      for (let i = 0; i < p.count; i++) {
        positions.push(p.getX(i), p.getY(i), p.getZ(i));
        normals.push(n.getX(i), n.getY(i), n.getZ(i));
        colors.push(paint.r, paint.g, paint.b);
      }
      mesh.dispose();
      if (shape !== mesh) shape.dispose();
    }
    const brick = '#e9572d', cream = '#ffebc7', glass = '#364c56';
    part(RB(.78,.48,.92,.09,1,3), brick, 0,-.015,0);
    part(RB(.76,.30,.87,.07,1,3), cream, 0,.19,0);
    part(RB(.80,.09,.93,.04,1,2), '#fff4d9', 0,.36,0);
    part(RB(.31,.055,.33,.02,1,2), '#c9c7ba', 0,.43,-.09);
    if (isCab) part(RB(.64,.045,.11,.02,1,2), glass, 0,.405,.32);
    for (const side of [-1,1]) {
      for (const z of [-.23,.04,.29]) {
        part(new T.BoxGeometry(.012,.19,.20), glass, side*.382,.19,z);
      }
      for (const z of [-.27,.27]) {
        const wheel = new T.CylinderGeometry(.115,.115,.08,12);
        wheel.rotateZ(Math.PI/2);
        part(wheel,'#35393b',side*.31,-.275,z);
      }
    }
    part(RB(.62,.21,.027,.012,1,2), glass, 0,.18,.437);
    if (isCab) {
      for (const x of [-.25,.25]) part(new T.SphereGeometry(.06,10,8),'#fff7aa',x,-.065,.458);
      part(new T.BoxGeometry(.24,.055,.03),'#ffe3a1',0,.312,.426);
    }
    const geometry = new T.BufferGeometry();
    for (const [name,values] of [['position',positions],['normal',normals],['color',colors]]) {
      geometry.setAttribute(name,new T.Float32BufferAttribute(values,3));
    }
    return geometry;
  }

  const paint = toon('#ffffff', {vertexColors:true});
  const carriageGeometry = trainGeometry(false);
  const headGeometry = trainGeometry(true);
  const head = new T.Mesh(headGeometry, paint);
  head.castShadow = true;
  world.add(head);
  const segMeshes = [null];

  // ---------- food ----------
  function starGeometry(outer, inner, depth) {
    const shape = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    shape.closePath();
    const g = new T.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 });
    g.translate(0, 0, -depth / 2);
    return g;
  }

  const ticketGroup = (function buildTicket() {
    const group = new T.Group(), pivot = new T.Group();
    const mesh = new T.Mesh(headGeometry, paint);
    mesh.castShadow = true;
    mesh.scale.setScalar(.72);
    mesh.position.y = .23;
    pivot.add(mesh);
    group.add(pivot);
    group.userData.pivot = pivot;
    world.add(group);
    return group;
  })();

  const starGroup = (function buildStar() {
    const g = new T.Group();
    const mesh = new T.Mesh(starGeometry(0.46, 0.22, 0.2), toon(PALETTE.star));
    mesh.castShadow = true;
    const pivot = new T.Group();
    pivot.add(mesh);
    g.add(pivot);
    g.userData.pivot = pivot;
    world.add(g);
    return g;
  })();

  // ---------- hearts ----------
  function makeHeartTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    g.translate(32, 36);
    g.beginPath();
    g.moveTo(0, 14);
    g.bezierCurveTo(-26, -6, -14, -30, 0, -12);
    g.bezierCurveTo(14, -30, 26, -6, 0, 14);
    g.closePath();
    g.fillStyle = '#FF6F91';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#FFD3DF';
    g.stroke();
    const tex = new T.CanvasTexture(c);
    tex.encoding = T.sRGBEncoding;
    return tex;
  }
  const heartTex = makeHeartTexture();
  const particles = [];
  for (let i = 0; i < 40; i++) {
    const mat = new T.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false });
    const sp = new T.Sprite(mat);
    sp.visible = false;
    world.add(sp);
    particles.push({ sprite: sp, vel: new T.Vector3(), life: 0, max: 1, size: 0.4, alive: false });
  }
  function burst(pos, normal, count) {
    for (let i = 0; i < count; i++) {
      const p = particles[i % particles.length];
      p.alive = true;
      p.life = 0;
      p.max = 0.6 + Math.random() * 0.5;
      p.size = 0.3 + Math.random() * 0.25;
      p.sprite.position.copy(pos);
      p.vel.set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3);
      p.vel.addScaledVector(_v1.fromArray(normal), 1.6 + Math.random() * 2.2);
      p.sprite.visible = true;
      p.sprite.material.opacity = 1;
    }
  }

  // ---------- game state ----------
  let state = 'menu';
  let cells = [];
  let vis = [];
  let dir = [1, 0, 0];
  let queue = [], assistantOpen = false;
  let forceDir = null;
  let acc = 0;
  let score = 0;
  let pickups = 0;
  let growthLeft = 0;
  let food = null;
  let best = 0;
  let deathT = 0;
  let shake = 0;
  let wasRecord = false;
  let time = 0;
  let fpsAvg = 0;
  // ---------- camera state ----------
  // Hold crossed faces together within two rows of their shared edge.
  // At a corner this can keep all three faces in a single view.
  const EDGE_ROWS = 2;
  const PITCH = { cube: 0.44, top: 0.14 };
  const TURN_OMEGA = 2.75;  // swing speed (rad/s ≈ 158°/s): a quarter turn takes about 0.6 s
  const TURN_MIN = 0.16;    // s, floor for a small correction
  const TURN_MAX = 0.75;    // s, ceiling for a long way round
  const BOX_H = 3.3;        // bounding half size of the cube (tiles + snake)
  let viewMode = 'cube';
  let pitchCur = 0;
  let camDist = 13;
  let distMenu = 13;        // orbiting menu shot
  let shiftCur = 0;
  let touchMode = false;
  let pend = null;          // active camera transition
  let turnClock = 0, turnDur = 0;   // s into the swing and how long it lasts
  let swingRate = 0;                // rad/s the view is turning right now
  let turnT = 0, turnV = 0; // swing progress 0..1 and its speed (progress/s), for debugging
  const camQ = new T.Quaternion();      // the view frame on screen (face normal = +z, screen-up = +y)
  const camAim = new T.Quaternion();    // frame the arrow keys are judged in
  const qFrom = new T.Quaternion();     // swing in flight: frame it starts from
  const qTo = new T.Quaternion();       // target view of the face, edge or corner
  const qPrev = new T.Quaternion();     // the frame that was on screen last frame
  const visibleAxes = V();              // signed axis for each face held in view
  const viewN = V(), viewUp = V();      // target viewing direction and screen-up
  const fitA = { dist: 13, shift: 0 };
  try { viewMode = localStorage.getItem('lianqiu-train-snake-view') === 'top' ? 'top' : 'cube'; } catch (e) { /* ignore */ }
  try { best = parseInt(localStorage.getItem('lianqiu-train-snake-best') || '0', 10) || 0; } catch (e) { /* ignore */ }

  function speed() { return Math.min(MAX_SPEED, BASE_SPEED + pickups * 0.22); }

  function syncSegMeshes() {
    for (let k = 1; k < cells.length; k++) {
      let m = segMeshes[k];
      if (!m) {
        m = new T.Mesh(carriageGeometry, paint);
        m.castShadow = true;
        m.userData.born = -10;
        world.add(m);
        segMeshes[k] = m;
      }
      m.visible = true;
    }
    for (let k = cells.length; k < segMeshes.length; k++) {
      if (segMeshes[k]) segMeshes[k].visible = false;
    }
  }

  function spawnTicket(isStar) {
    const occupied = {};
    cells.forEach(function (c) { occupied[c.key] = true; });
    const free = Cube.allCells.filter(function (c) { return !occupied[c.key]; });
    if (!free.length) { food = null; ticketGroup.visible = false; starGroup.visible = false; return; } // board is full
    const cell = free[Math.floor(Math.random() * free.length)];
    const g = isStar ? starGroup : ticketGroup;
    food = {
      cell: cell,
      type: isStar ? 'star' : 'ticket',
      timer: isStar ? 7 : Infinity,
      age: 0,
      group: g,
      base: cellPos(cell, isStar ? TILE_TOP + 0.2 : TILE_TOP + 0.06)
    };
    ticketGroup.visible = !isStar;
    starGroup.visible = isStar;
    const a = _v1.fromArray(cell.face.a);
    const n = _v2.fromArray(cell.n);
    const z = _v3.crossVectors(a, n);
    _m.makeBasis(a, n, z);
    g.quaternion.setFromRotationMatrix(_m);
    g.position.copy(food.base);
    g.scale.setScalar(0.001);
  }

  function resetGame() {
    cells = [];
    for (let k = 0; k < START_LEN; k++) cells.push(Cube.cellAt(Cube.FACES[4], 3 - k, 3));
    dir = [1, 0, 0];
    resetView();
    queue = [];
    forceDir = null;
    acc = -0.9;
    score = 0;
    pickups = 0;
    growthLeft = 0;
    deathT = 0;
    shake = 0;
    vis = cells.map(function (c) { return { from: c, to: c }; });
    syncSegMeshes();
    segMeshes.forEach(function (m) { if (m) m.userData.born = -10; });
    spawnTicket(false);
    updateHud();
  }

  function toScreen(v) {
    _t.copy(v).applyMatrix4(world.matrixWorld).project(camera);
    return { x: _t.x, y: _t.y }; // y positive = up on screen (same as key vectors)
  }

  // Read keys in the screen-aligned grid frame of the current face.
  function steer(headCell, curDir, key) {
    const n = headCell.n;
    const cands = [curDir, cross(n, curDir), cross(curDir, n)];
    _right.set(1, 0, 0).applyQuaternion(camAim);          // screen-right / screen-up in world space
    _up.set(0, 1, 0).applyQuaternion(camAim);
    let bestDir = curDir;
    let bestScore = 0.35;
    for (let i = 0; i < cands.length; i++) {
      const s = _v1.fromArray(cands[i]).dot(_right) * key[0] + _v1.dot(_up) * key[1];
      if (s > bestScore) { bestScore = s; bestDir = cands[i]; }
    }
    return bestDir;
  }

  function die(target) {
    state = 'dying';
    deathT = 0;
    shake = 0.3;
    vis[0].to = target;
    SFX.play('over');
    recordScore();
  }

  function recordScore() {
    wasRecord = score > best;
    if (wasRecord) {
      best = score;
      try { localStorage.setItem('lianqiu-train-snake-best', String(best)); } catch (e) { /* ignore */ }
    }
  }

  function eat() {
    const star = food.type === 'star';
    const pts = star ? 3 : 1;
    score += pts;
    pickups++;
    growthLeft += star ? 2 : 1;
    SFX.play(star ? 'star' : 'eat');
    burst(food.group.position, food.cell.n, star ? 16 : 8);
    popText('+' + pts, food.group.position, star ? '#FFB000' : '#FF5C8A');
    bump(dom.score);
    spawnTicket(!star && pickups % 5 === 0);
    updateHud();
  }

  function step() {
    let nd = dir;
    if (forceDir) { nd = forceDir; forceDir = null; }
    else if (queue.length) nd = steer(cells[0], dir, queue.shift());
    const target = Cube.nextCell(cells[0], nd);
    const eating = food && target.key === food.cell.key;
    const willGrow = growthLeft > 0 || eating;
    for (let i = 0; i < cells.length; i++) {
      if (!willGrow && i === cells.length - 1) continue;
      if (cells[i].key === target.key) { die(target); return; }
    }
    if (!sameDir(nd, dir)) { dir = nd; SFX.play('turn'); }

    const prev = cells;
    const L = prev.length;
    const next = [target];
    for (let i = 0; i < L - (willGrow ? 0 : 1); i++) next.push(prev[i]);
    cells = next;
    syncSegMeshes();
    for (let k = 0; k < next.length; k++) {
      const v = vis[k] || (vis[k] = {});
      v.from = k < L ? prev[k] : next[k];
      v.to = next[k];
    }
    if (willGrow && next.length > L) segMeshes[next.length - 1].userData.born = time;
    vis.length = next.length;
    if (target.n !== prev[0].n) dir = [-prev[0].n[0], -prev[0].n[1], -prev[0].n[2]];
    camStep();
    if (eating) eat();
    if (growthLeft > 0) growthLeft--;
    if (cells.length === Cube.allCells.length) {
      state = 'over';
      recordScore();
      showOverlay('over');
    }
  }

  // ---------- visuals per frame ----------
  function pathPose(a, b, t, ahead, outP, outUp, outFwd) {
    const pa = ridePos(a);
    const pb = ridePos(b);
    _p.lerpVectors(pa, pb, t);
    const inner = RIDE_H - RIDE_R;
    _inner.set(clamp(_p.x, -inner, inner), clamp(_p.y, -inner, inner), clamp(_p.z, -inner, inner));
    _d.subVectors(_p, _inner);
    let len = _d.length();
    if (len < 1e-5) { _d.copy(pa).sub(_inner); len = _d.length() || 1; }
    outUp.copy(_d).divideScalar(len);
    outP.copy(_inner).addScaledVector(outUp, RIDE_R);
    outFwd.subVectors(pb, pa);
    if (outFwd.lengthSq() < 1e-6) outFwd.subVectors(ridePos(ahead), pa);
    outFwd.addScaledVector(outUp, -outFwd.dot(outUp));
    if (outFwd.lengthSq() < 1e-6) outFwd.fromArray(a.face.a);
    outFwd.normalize();
  }

  function updateSnake(t) {
    const len = cells.length;
    for (let k = 0; k < len; k++) {
      const v = vis[k];
      let tt = t;
      if (k === 0 && state === 'dying') tt = 0.32 * Math.sin(Math.min(deathT / 0.35, 1) * Math.PI);
      const ahead = k ? cells[k - 1] : Cube.nextCell(cells[0], dir);
      pathPose(v.from, v.to, tt, ahead, _p, _up, _fwd);
      _right.crossVectors(_up, _fwd).normalize();
      _m.makeBasis(_right, _up, _fwd);
      if (k === 0) {
        head.position.copy(_p);
        head.quaternion.setFromRotationMatrix(_m);
      } else {
        const m = segMeshes[k];
        m.position.copy(_p);
        m.quaternion.setFromRotationMatrix(_m);
        const born = m.userData.born || -10;
        const grow = time - born < 0.35 ? Math.max(0.001, easeOutBack((time - born) / 0.35)) : 1;
        m.scale.setScalar(grow);
      }
    }
  }

  function resetView() {
    // lock the camera to the starting face, level with the world: the head points screen-right
    pend = null;
    turnT = 0;
    turnV = 0;
    visibleAxes.fromArray(cells[0].n);
    viewN.copy(visibleAxes);
    swingRate = 0;
    qPrev.copy(camQ);
    viewUp.crossVectors(viewN, _d.fromArray(dir)).normalize();
    frameQ(viewN, viewUp, qTo);
  }

  // quaternion of a view frame: viewing direction on +z, screen-up on +y
  function frameQ(n, up, out) {
    _m.lookAt(_fv.copy(n).multiplyScalar(10), ZERO, up);
    return out.setFromRotationMatrix(_m);
  }

  // Choose the grid axis closest to screen-up so all four controls stay distinct.
  function gridUp(face, up) {
    _v1.fromArray(face.a);
    _v2.fromArray(face.b);
    const a = up.dot(_v1), b = up.dot(_v2);
    return Math.abs(a) > Math.abs(b) ? up.copy(_v1).multiplyScalar(Math.sign(a)) :
      up.copy(_v2).multiplyScalar(Math.sign(b));
  }

  function camStep() {
    const cell = cells[0];
    const faceAxis = Cube.axisOf(cell.n);
    _n.copy(visibleAxes);
    _n.setComponent(faceAxis, cell.n[faceAxis]);
    for (let axis = 0; axis < 3; axis++) {
      // Cell centres are in doubled coordinates, with the outer row at N - 1.
      if (axis !== faceAxis && cell.c[axis] * _n.getComponent(axis) < N - 2 * EDGE_ROWS + 1) {
        _n.setComponent(axis, 0);
      }
    }
    if (_n.equals(visibleAxes)) return;
    visibleAxes.copy(_n);
    _n.normalize();
    viewUp.applyQuaternion(_q.setFromUnitVectors(viewN, _n));
    viewN.copy(_n);
    if (visibleAxes.lengthSq() === 1) gridUp(cell.face, viewUp);
    frameQ(viewN, viewUp, qTo);
    qFrom.copy(camQ);
    turnClock = 0;
    const angle = camQ.angleTo(qTo);
    turnDur = clamp(angle / TURN_OMEGA, TURN_MIN, TURN_MAX);
    // a top-speed snake crosses a face in half a second; a swing that is still running when the next
    // edge arrives never gets to rest, and the picture ends up pulsing instead of turning. So the
    // swing is never allowed to outlast the face it is turning onto.
    turnDur = Math.min(turnDur, (0.85 * N) / speed());
    // a snake this fast can cross the next edge before the swing has landed; the new swing has to
    // pick up the speed the old one had, or the picture stops dead halfway round
    pend = { n: viewN.toArray(), mode: visibleAxes.lengthSq() === 1 ? 'face' : 'edge',
      m: Math.min(1.6, (swingRate * turnDur) / Math.max(angle, 1e-4)) };
  }

  // Smallest camera distance that keeps the cube's bounding box inside the play window when
  // the view frame is `frame`, plus the screen-up shift that centres it in that window.
  function fitFrame(frame, pitch, out) {
    const tanH = Math.tan((camera.fov * Math.PI) / 360);
    const top = touchMode ? 0.72 : 0.86, bot = touchMode ? -0.46 : -0.78;  // allowed screen window (NDC y)
    const mid = (top + bot) / 2;
    const xLim = 0.9 * tanH * camera.aspect;            // allowed half width (NDC x)
    _m.lookAt(_v1.set(0, -Math.sin(pitch), Math.cos(pitch)), ZERO, UP);
    _q.copy(frame).multiply(_q2.setFromRotationMatrix(_m)).invert();         // world → camera (pitch included)
    let d = 0;
    for (let x = -1; x <= 1; x += 2) for (let y = -1; y <= 1; y += 2) for (let z = -1; z <= 1; z += 2) {
      _t.set(x * BOX_H, y * BOX_H, z * BOX_H).applyQuaternion(_q);         // corner, camera at the origin
      d = Math.max(d,
        Math.abs(_t.x) / xLim - _t.z,                                      // inside the left / right margin
        (_t.y - top * tanH * _t.z) / ((top - mid) * tanH),                 // below the HUD
        (bot * tanH * _t.z - _t.y) / ((mid - bot) * tanH));                // above the d-pad
    }
    out.dist = d;
    out.shift = -mid * d * tanH;                         // camera offset along screen-up
  }

  // Keep the cab centered through the dissolve, then pull back into the
  // same fitted camera used by the first playable frame.
  let arrivalProgress = 0;
  const cabWorld = V(), closeEye = V(), cabUp = V(), closeRotation = new T.Quaternion();

  function frameArrival() {
    head.getWorldPosition(cabWorld);
    cabUp.set(0,1,0).applyQuaternion(head.quaternion);
    closeEye.set(2.7,1.45,3.7).applyQuaternion(head.quaternion).add(cabWorld);
    closeRotation.setFromRotationMatrix(_m.lookAt(closeEye,cabWorld,cabUp));
    camera.position.lerp(closeEye, 1 - arrivalProgress);
    camera.quaternion.slerp(closeRotation, 1 - arrivalProgress);
  }

  function updateCamera(dt) {
    let wantDist, wantShift = 0, wantPitch = 0;
    if (state === 'menu') {
      const a = time * 0.3 + 0.6;
      const b = Math.sin(time * 0.4) * 0.35 + 0.35;
      _n.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b));
      frameQ(_n, UP, _target);
      camQ.slerp(_target, 1 - Math.exp(-dt * 2));
      wantDist = distMenu;
    } else {
      if (pend) {
        turnClock += dt;
        const u = Math.min(1, turnClock / turnDur);
        // smoothstep, plus a term that lets the swing start with the speed the previous one had
        const ease = Math.min(1, u * u * (3 - 2 * u) + pend.m * (u * u * u - 2 * u * u + u));
        camQ.copy(qFrom).slerp(qTo, ease);
        turnT = ease;
        turnV = ((6 * u - 6 * u * u) + pend.m * (3 * u * u - 4 * u + 1)) / turnDur;
        if (u >= 1) {
          camQ.copy(qTo);
          pend = null;
          turnT = 0;
          turnV = 0;
        }
      } else {
        // settle onto the locked face (game start, restart) without a jump
        camQ.slerp(qTo, 1 - Math.exp(-dt * 2.6));
        if (camQ.angleTo(qTo) < 1e-4) camQ.copy(qTo);
      }
      swingRate = qPrev.angleTo(camQ) / Math.max(dt, 1e-4);
      qPrev.copy(camQ);
      // Leave the shared view unpitched so all held faces are equally visible.
      wantPitch = visibleAxes.lengthSq() === 1 ? PITCH[viewMode] : 0;
      fitFrame(qTo, wantPitch, fitA);
      wantDist = fitA.dist * 1.015;
      wantShift = fitA.shift;

      // Unfold the target view onto the head's current face for four-way input.
      const face = cells[0].face;
      _n.fromArray(face.n);
      _up.copy(viewUp).applyQuaternion(_q.setFromUnitVectors(viewN, _n));
      frameQ(_n, gridUp(face, _up), camAim);
    }
    pitchCur += (wantPitch - pitchCur) * (1 - Math.exp(-dt * 4));
    // Ease framing changes between face, edge and corner views.
    camDist += (wantDist - camDist) * (1 - Math.exp(-dt * (state === 'menu' ? 3 : 6)));
    shiftCur += (wantShift - shiftCur) * (1 - Math.exp(-dt * 3.5));

    if (state === 'arriving') {
      camQ.copy(qTo);
      pitchCur = wantPitch;
      camDist = wantDist;
      shiftCur = wantShift;
    }

    // camera sits a little toward the screen-bottom side of the face and looks at the cube
    _m.lookAt(_v1.set(0, -Math.sin(pitchCur), Math.cos(pitchCur)), ZERO, UP);
    _q.copy(camQ).multiply(_q2.setFromRotationMatrix(_m));
    camera.quaternion.copy(_q);
    camera.position.set(0, 0, camDist).applyQuaternion(_q);
    camera.position.addScaledVector(_v2.set(0, 1, 0).applyQuaternion(_q), shiftCur);

    if (state === 'arriving') frameArrival();
    if (shake > 0.002) {
      camera.position.x += (Math.random() - 0.5) * shake;
      camera.position.y += (Math.random() - 0.5) * shake;
      shake *= Math.exp(-dt * 9);
    }
    sun.position.set(-6, 7, 6).applyQuaternion(_q).setLength(14);
    sun.target.position.set(0, 0, 0);
  }

  function update(dt) {
    time += dt;
    world.position.y = Math.sin(time * 1.2) * 0.06;
    if (food) {
      food.age += dt;
      const g = food.group;
      g.scale.setScalar(Math.max(0.001, easeOutBack(Math.min(1, food.age / 0.35))));
      g.position.copy(food.base).addScaledVector(_v1.fromArray(food.cell.n), 0.04 * Math.sin(time * 3));   // hover, never sink into the tile
      if (food.type === 'star') {
        g.userData.pivot.rotation.z = time * 2.4;   // spin around the face normal
        if (state === 'playing') food.timer -= dt;
        g.visible = food.timer > 2 || Math.sin(time * 26) > 0;
        if (food.timer <= 0 && state === 'playing') spawnTicket(false);
      } else {
        g.userData.pivot.rotation.y = Math.sin(time * 2.6) * 0.12;   // gentle turn in the tile plane
      }
    }

    if (state === 'playing') {
      acc += dt;
      const dur = 1 / speed();
      if (acc >= dur) { acc -= dur; step(); }
      updateSnake(clamp(acc / dur, 0, 1));
    } else if (state === 'paused') {
      updateSnake(clamp(acc * speed(), 0, 1));
    } else if (state === 'dying') {
      deathT += dt;
      updateSnake(0);
      if (deathT > 0.9) { state = 'over'; showOverlay('over'); }
    } else {
      updateSnake(0);
    }


    particles.forEach(function (p) {
      if (!p.alive) return;
      p.life += dt;
      const k = p.life / p.max;
      if (k >= 1) { p.alive = false; p.sprite.visible = false; return; }
      p.sprite.position.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(1 - 1.6 * dt);
      p.vel.y += 0.8 * dt;
      p.sprite.material.opacity = 1 - k * k;
      p.sprite.scale.setScalar(p.size * (1 - k * 0.5));
    });

    updateCamera(dt);
  }

  function loop(now) {
    const raw = (now - (loop.last || now)) / 1000;
    if (raw > 0 && raw < 1) fpsAvg = fpsAvg ? fpsAvg * 0.9 + raw * 0.1 : raw;
    const dt = clamp(raw, 0, 0.05);
    loop.last = now;
    if(!assistantOpen) {
      update(dt);
      renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
  }

  // ---------- layout ----------
  function layout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const tanH = Math.tan((camera.fov * Math.PI) / 360);
    const limit = Math.min(tanH * 0.84, tanH * camera.aspect * 0.9);
    distMenu = 4.3 / limit + 3.2;                         // the play framing is fitted every frame (fitFrame)
  }

  function setView(mode) {
    viewMode = mode === 'top' ? 'top' : 'cube';
    try { localStorage.setItem('lianqiu-train-snake-view', viewMode); } catch (e) { /* ignore */ }
    dom.btnView.textContent = viewMode === 'top' ? '▦' : '🎲';
    dom.btnView.title = '切换视角：' + (viewMode === 'top' ? '俯视' : '立体') + ' (V)';
    layout();
  }
  window.addEventListener('resize', layout);
  layout();

  // ---------- UI ----------
  const dom = {
    score: document.getElementById('score'),
    overlay: document.getElementById('overlay'),
    cardTitle: document.getElementById('card-title'),
    cardSub: document.getElementById('card-sub'),
    cardBtn: document.getElementById('card-btn'),
    stats: document.getElementById('stats'),
    statScore: document.getElementById('stat-score'),
    btnPause: document.getElementById('btn-pause'),
    btnView: document.getElementById('btn-view'),
    dpad: document.getElementById('dpad'),
    pops: document.getElementById('pops'),
    hint: document.getElementById('hint')
  };

  function bump(el) {
    const target = el.closest('.pill') || el;
    target.classList.remove('bump');
    void target.offsetWidth;
    target.classList.add('bump');
  }

  function updateHud() {
    dom.score.textContent = String(score);
  }

  function popText(text, pos, color) {
    _t.copy(pos);
    world.localToWorld(_t);
    _t.project(camera);
    const el = document.createElement('div');
    el.className = 'pop';
    el.textContent = text;
    el.style.color = color;
    el.style.left = ((_t.x + 1) / 2 * window.innerWidth) + 'px';
    el.style.top = ((1 - _t.y) / 2 * window.innerHeight) + 'px';
    dom.pops.appendChild(el);
    setTimeout(function () { el.remove(); }, 900);
  }

  function showOverlay(kind) {
    dom.overlay.classList.add('show');
    dom.stats.style.display = 'none';
    dom.hint.classList.remove('show');
    if (kind === 'menu') {
      dom.cardTitle.textContent = '方块小火车';
      dom.cardSub.textContent = '在方块表面转向，越过棱边开往另一面。收集小火车头加挂车厢，小心车尾！';
      dom.cardBtn.textContent = '开始游戏';
    } else if (kind === 'paused') {
      dom.cardTitle.textContent = '休息一下～';
      dom.cardSub.textContent = '列车已暂停';
      dom.cardBtn.textContent = '继续游戏';
    } else {
      const full = cells.length === Cube.allCells.length;
      dom.cardTitle.textContent = full ? '全线通车！' : wasRecord ? '新纪录！🎉' : '撞到车厢了！';
      dom.cardSub.textContent = full ? '你的列车走满了六个面。' : wasRecord ? '这是你目前的最好成绩！' : '换条线路，再开一趟！';
      dom.stats.style.display = 'flex';
      dom.statScore.textContent = String(score);
      dom.cardBtn.textContent = '再来一局';
      SFX.duck(0.45);
    }
  }
  function hideOverlay() {
    dom.overlay.classList.remove('show');
    if (!document.body.classList.contains('touch')) dom.hint.classList.add('show');
  }

  function startGame() {
    SFX.unlock();
    SFX.music(true);
    SFX.duck(1);
    if (state !== 'arriving') resetGame();
    wasRecord = false;
    state = 'playing';
    hideOverlay();
    SFX.play('start');
  }

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      showOverlay('paused');
      SFX.duck(0.3);
      SFX.play('pause');
    } else if (state === 'paused') {
      state = 'playing';
      hideOverlay();
      SFX.duck(1);
      SFX.play('pause');
    }
  }

  function press(key) {
    if (assistantOpen || (state !== 'playing' && state !== 'paused')) return;
    if (queue.length < 2) queue.push(key);
  }

  dom.cardBtn.addEventListener('click', function () {
    if (state === 'paused') togglePause(); else startGame();
  });
  dom.btnPause.addEventListener('click', function () {
    if (state === 'menu' || state === 'over') return;
    togglePause();
  });
  dom.btnView.addEventListener('click', function () {
    setView(viewMode === 'top' ? 'cube' : 'top');
  });
  setView(viewMode);

  const KEYS = {
    ArrowUp: [0, 1], KeyW: [0, 1],
    ArrowDown: [0, -1], KeyS: [0, -1],
    ArrowLeft: [-1, 0], KeyA: [-1, 0],
    ArrowRight: [1, 0], KeyD: [1, 0]
  };
  window.addEventListener('keydown', function (e) {
    if (assistantOpen) return;
    if (KEYS[e.code]) {
      e.preventDefault();
      if (!e.repeat) press(KEYS[e.code]);
    } else if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (state === 'playing' || state === 'paused') { if (!e.repeat && e.code === 'Space') togglePause(); }
      else if (!e.repeat) startGame();
    } else if (e.code === 'KeyV') {
      if (!e.repeat) setView(viewMode === 'top' ? 'cube' : 'top');
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (!e.repeat && (state === 'playing' || state === 'paused')) togglePause();
    }
  });

  // swipe / drag steering
  let touch = null;
  canvas.addEventListener('pointerdown', function (e) {
    touch = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!touch || e.pointerId !== touch.id) return;
    const dx = e.clientX - touch.x;
    const dy = e.clientY - touch.y;
    if (Math.hypot(dx, dy) < 24) return;
    press(Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? -1 : 1]);
    touch = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  window.addEventListener('pointerup', function () { touch = null; });
  window.addEventListener('pointercancel', function () { touch = null; });

  Array.prototype.forEach.call(dom.dpad.querySelectorAll('button'), function (b) {
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      const k = b.getAttribute('data-k').split(',');
      press([parseInt(k[0], 10), parseInt(k[1], 10)]);
    });
  });
  function enableTouch() {
    touchMode = true;
    document.body.classList.add('touch');
    dom.hint.classList.remove('show');
    layout();
  }
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) enableTouch();
  window.addEventListener('touchstart', enableTouch, { once: true, passive: true });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && state === 'playing') togglePause();
  });
  window.addEventListener('blur', function () { if (state === 'playing') togglePause(); });

  // ---------- debug / embedding info ----------
  window.CubeSnake = {
    info: function () { return { state: state, score: score, length: cells.length, fps: Math.round(1 / (fpsAvg || 1)), camDist: +camDist.toFixed(1) }; },
    start: startGame,
    // greedy bot used for automated checks / demo: steps n cells toward the food
    bot: function (n) {
      let eaten = 0;
      let s = 0;
      for (; s < n && state === 'playing'; s++) {
        const head = cells[0];
        const goal = ridePos(food.cell);
        const occ = {};
        cells.forEach(function (c, i) { if (i < cells.length - 1) occ[c.key] = true; });
        let pick = dir, bestD = 1e9;
        [dir, cross(head.n, dir), cross(dir, head.n)].forEach(function (c) {
          const m = Cube.nextCell(head, c);
          if (occ[m.key]) return;
          const d = ridePos(m).distanceTo(goal);
          if (d < bestD) { bestD = d; pick = c; }
        });
        forceDir = pick;
        const before = cells.length;
        update(1 / speed() + 0.02);
        if (cells.length > before) eaten++;
      }
      world.updateMatrixWorld(true);
      return { steps: s, state: state, score: score, length: cells.length };
    },
    advance: function (sec) { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) update(1 / 60); world.updateMatrixWorld(true); camera.updateMatrixWorld(true); },
    // test aid: simulate n collected tickets, which is what raises the speed
    feed: function (n) { pickups += n; },
    // screen position (NDC, y up) of the head and of the cell straight ahead of it
    headScreen: function () {
      world.updateMatrixWorld(true); camera.updateMatrixWorld(true);
      const p = head.getWorldPosition(new T.Vector3()).project(camera);
      const q = toScreen(_v1.copy(ridePos(cells[0])).addScaledVector(_v2.fromArray(dir), 1));
      return { head: [+p.x.toFixed(3), +p.y.toFixed(3)], ahead: [+q.x.toFixed(3), +q.y.toFixed(3)] };
    },
    view: function () {
      return {
        mode: viewMode, n: viewN.toArray(), up: viewUp.toArray(), pitch: +pitchCur.toFixed(3), dist: +camDist.toFixed(2),
        fit: { want: +fitA.dist.toFixed(2), shift: +fitA.shift.toFixed(2), swing: +(pend ? qFrom.angleTo(camQ) : 0).toFixed(3), aspect: +camera.aspect.toFixed(3) },
        turn: { mode: pend ? pend.mode : null, n: pend ? pend.n.slice() : null, t: +turnT.toFixed(4), v: +turnV.toFixed(3), s: pend ? +(turnClock / turnDur).toFixed(3) : null, dur: pend ? +turnDur.toFixed(3) : null },
        // frame the keys are judged in (n = toward the camera, up = screen-up)
        aim: { n: V().set(0, 0, 1).applyQuaternion(camAim).toArray(), up: V().set(0, 1, 0).applyQuaternion(camAim).toArray() },
        // the camera orientation itself, for motion profiling
        q: [camera.quaternion.x, camera.quaternion.y, camera.quaternion.z, camera.quaternion.w]
      };
    },
    render: function () { world.updateMatrixWorld(true); camera.updateMatrixWorld(true); renderer.render(scene, camera); },
    box: function () {
      world.updateMatrixWorld(true); camera.updateMatrixWorld(true);
      const lo = [9, 9], hi = [-9, -9];
      for (let x = -3; x <= 3; x += 6) for (let y = -3; y <= 3; y += 6) for (let z = -3; z <= 3; z += 6) {
        const p = _t.set(x, y, z).applyMatrix4(world.matrixWorld).project(camera);
        lo[0] = Math.min(lo[0], p.x); lo[1] = Math.min(lo[1], p.y); hi[0] = Math.max(hi[0], p.x); hi[1] = Math.max(hi[1], p.y);
      }
      return { lo: lo.map(function (v) { return +v.toFixed(3); }), hi: hi.map(function (v) { return +v.toFixed(3); }), vp: [window.innerWidth, window.innerHeight] };
    },
    // where the food sits: its "up" versus the face normal, and its offset from the tile centre (in the tile plane)
    food: function () {
      if (!food) return null;
      const g = food.group;
      world.updateMatrixWorld(true);
      const up = new T.Vector3(0, 1, 0).applyQuaternion(g.getWorldQuaternion(new T.Quaternion()));
      const n = _v1.fromArray(food.cell.n);
      const c = cellPos(food.cell, TILE_TOP, _v2);
      const d = g.getWorldPosition(_v3).sub(c);
      const side = d.clone().addScaledVector(n, -d.dot(n));
      return { type: food.type, n: n.toArray(), upDot: +up.dot(n).toFixed(4), tilt: +up.angleTo(n).toFixed(4), offTile: +side.length().toFixed(4), height: +d.dot(n).toFixed(3) };
    },
    // NDC position of the centre of Cube.allCells[idx] in the current camera (copies the cached ride vector)
    cellScreen: function (idx) {
      world.updateMatrixWorld(true); camera.updateMatrixWorld(true);
      const p = _t.copy(ridePos(Cube.allCells[idx])).applyMatrix4(world.matrixWorld).project(camera);
      return [+p.x.toFixed(4), +p.y.toFixed(4)];
    },
    cell: function () { return { n: cells[0].n, i: cells[0].i, j: cells[0].j, dir: dir.slice(), acc: +acc.toFixed(3) }; },
    // whole board for automated play / filming: snake cells (head first) and the food cell, as cube coordinates
    snapshot: function () {
      return { state: state, score: score, dir: dir.slice(), body: cells.map(function (c) { return c.c.slice(); }), food: food ? food.cell.c.slice() : null, foodType: food ? food.type : null };
    },
    setView: setView
  };

  // ---------- go ----------
  resetGame();
  showOverlay('menu');
  window.TrainActivity = {
    prepareArrival() {
      state = 'arriving';
      arrivalProgress = 0;
      document.getElementById('ui').hidden = true;
      update(0);
      renderer.render(scene,camera);
    },
    setArrival(progress) { arrivalProgress = clamp(progress,0,1); },
    depart() {
      arrivalProgress = 1;
      document.getElementById('ui').hidden = false;
      startGame();
    },
    result() { return state === 'over' ? {status:'completed', score} : {status:'exit'}; },
    setAssistantOpen(open) {
      assistantOpen = open;
      touch = null;
      queue.length = 0;
      if(!open) {canvas.tabIndex=-1;canvas.focus({preventScroll:true});}
    },
    setSound(enabled) { SFX.setMuted(!enabled); },
    stop() { SFX.close(); renderer.dispose(); renderer.forceContextLoss(); }
  };
  requestAnimationFrame(loop);
})();
