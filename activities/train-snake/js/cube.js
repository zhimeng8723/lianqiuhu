/* Cube surface topology: cells, neighbours and edge wrap-around (integer maths). */
(function () {
  'use strict';
  const N = 6; // cells per face edge

  // n = normal, a/b = tangent axes with a x b = n
  const FACES = [
    { id: 0, n: [1, 0, 0], a: [0, 1, 0], b: [0, 0, 1] },   // +x mint
    { id: 1, n: [-1, 0, 0], a: [0, 0, 1], b: [0, 1, 0] },  // -x sky
    { id: 2, n: [0, 1, 0], a: [0, 0, 1], b: [1, 0, 0] },   // +y lemon
    { id: 3, n: [0, -1, 0], a: [1, 0, 0], b: [0, 0, 1] },  // -y peach
    { id: 4, n: [0, 0, 1], a: [1, 0, 0], b: [0, 1, 0] },   // +z pink
    { id: 5, n: [0, 0, -1], a: [0, 1, 0], b: [1, 0, 0] }   // -z lilac
  ];

  function axisOf(v) {
    return v[0] !== 0 ? 0 : (v[1] !== 0 ? 1 : 2);
  }

  function faceByNormal(n) {
    for (let i = 0; i < FACES.length; i++) {
      const f = FACES[i];
      if (f.n[0] === n[0] && f.n[1] === n[1] && f.n[2] === n[2]) return f;
    }
    return FACES[4];
  }

  // cell centres in doubled integer coordinates: odd offsets, normal component = N
  function makeCell(n, c) {
    const face = faceByNormal(n);
    const i = (c[axisOf(face.a)] + N - 1) / 2;
    const j = (c[axisOf(face.b)] + N - 1) / 2;
    return { n: n, c: c, key: c.join(','), face: face, i: i, j: j };
  }

  function cellAt(face, i, j) {
    const c = [0, 0, 0];
    c[axisOf(face.a)] = 2 * i + 1 - N;
    c[axisOf(face.b)] = 2 * j + 1 - N;
    c[axisOf(face.n)] = N * face.n[axisOf(face.n)];
    return makeCell(face.n, c);
  }

  // step one cell in direction d (unit axis vector). Leaving the face wraps onto the neighbour.
  function nextCell(cell, d) {
    const c = cell.c;
    const n = cell.n;
    const da = axisOf(d);
    const na = axisOf(n);
    const c2 = [c[0] + 2 * d[0], c[1] + 2 * d[1], c[2] + 2 * d[2]];
    if (Math.abs(c2[da]) <= N) return makeCell(n, c2);
    const oa = 3 - da - na;
    const c3 = [0, 0, 0];
    c3[da] = N * d[da];
    c3[na] = (N - 1) * n[na]; // first row on the new face, right next to the edge
    c3[oa] = c[oa];
    return makeCell(d, c3);
  }

  const allCells = [];
  FACES.forEach(function (face) {
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) allCells.push(cellAt(face, i, j));
    }
  });

  window.Cube = {
    N: N,
    FACES: FACES,
    allCells: allCells,
    axisOf: axisOf,
    cellAt: cellAt,
    nextCell: nextCell
  };
})();
