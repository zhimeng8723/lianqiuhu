const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(require.resolve("../assets/renderer.js"), "utf8");
const Mesh = vm.runInNewContext(source + "\nLake3D.Mesh");

test("chunked vertices preserve flat and smooth shading, tints and material through buffer growth", () => {
  const mesh = new Mesh(16);
  const vertices = [[1,2,3],[4,2,3],[1,6,6]];
  const normals = [[1,0,0],[0,1,0],[0,0,1]];
  const tints = [[.2,.3,.4],[.5,.6,.7],[.8,.9,1]];
  const expected = [];
  for (let i=0; i<20; i++) {
    const smooth = i%2 === 1;
    mesh.tri(...vertices, 0x336699, 3.25, smooth ? normals : undefined, smooth ? tints : undefined);
    vertices.forEach((v,j) => {
      expected.push(...v, ...(smooth ? normals[j] : [0,-.6,.8]), ...(smooth ? tints[j] : [.2,.4,.6]), 3.25);
    });
  }
  const cell = mesh.cells.get("0,0");
  assert.equal(cell.used, expected.length);
  assert.deepEqual(Array.from(cell.data.subarray(0,cell.used)), Array.from(new Float32Array(expected)));
  assert.deepEqual(Array.from(cell.min), [1,2,3]);
  assert.deepEqual(Array.from(cell.max), [4,6,6]);
});

test("consecutive faces respect cell boundaries, ownership and animated zones", () => {
  const mesh = new Mesh(16);
  const base = mesh.cell(-.1,0);
  assert.equal(mesh.cell(-16,15,2), base);
  assert.notEqual(mesh.cell(0,15), base);
  assert.equal(mesh.cell(-1,15), base);
  assert.notEqual(mesh.cell(-1,16), base);
  assert.equal(mesh.cell(-1,0), base);
  mesh.setPart("b1");
  const building = mesh.cell(-1,0);
  assert.notEqual(building, base);
  for (const [material,zone] of [[Mesh.holoKoi,"C"],[Mesh.springPetal,"D"],[Mesh.expoSteam,"F"]]) {
    const effect = mesh.cell(-1,0,material);
    assert.equal(effect.effectZone, zone);
    assert.equal(effect.part, "b1");
  }
  assert.equal(mesh.cell(-1,0), building);
  mesh.setPart(undefined);
  assert.equal(mesh.cell(-1,0), base);
  assert.equal(mesh.cells.size, 7);
});

test("tapered beam sides and cap triangles share the same ordered rim vertices", () => {
  const mesh = new Mesh();
  const sides = 8;
  mesh.beam([10,0,8], [10,3,8], 2, 0xffffff, sides, .5);
  const position = i => Array.from(mesh.data.slice(i*10,i*10+3));
  assert.equal(mesh.data.length, sides*90);
  for (let i=0; i<sides; i++) {
    const at = i*9, angle = i*2*Math.PI/sides;
    assert.deepEqual(position(at), [10-2*Math.sin(angle),0,8-2*Math.cos(angle)]);
    assert.deepEqual(position(at+5), [10-Math.sin(angle),3,8-Math.cos(angle)]);
    assert.deepEqual(position(at+6), [10,3,8]);
    assert.deepEqual(position(at+7), position(at+5));
    assert.deepEqual(position(at+8), position(at+2));
  }
});
