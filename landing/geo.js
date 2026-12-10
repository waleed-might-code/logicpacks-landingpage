// Pack shapes. The fullerene (C60) is the default pack; every shape is laid out as 60 atoms so they can morph.
import * as THREE from './vendor/three.module.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PHI = (1 + Math.sqrt(5)) / 2;
export const NA = 60;

function evenPerms(v) { return [[v[0], v[1], v[2]], [v[1], v[2], v[0]], [v[2], v[0], v[1]]]; }
function signs(v) {
  const out = [];
  for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) out.push([v[0] * sx, v[1] * sy, v[2] * sz]);
  return out;
}
function uniq(list) {
  const m = new Map();
  for (const v of list) { const k = v.map(x => (Math.abs(x) < 1e-9 ? 0 : x).toFixed(4)).join(','); if (!m.has(k)) m.set(k, V(...v)); }
  return [...m.values()];
}
function edgesByLen(verts, len, eps = 1e-3) {
  const e = [];
  for (let i = 0; i < verts.length; i++) for (let j = i + 1; j < verts.length; j++) if (Math.abs(verts[i].distanceTo(verts[j]) - len) < eps) e.push([i, j]);
  return e;
}
function facesFromDirs(verts, dirs, k) { // face = the k vertices most aligned with dir
  return dirs.map(d => {
    const n = d.clone().normalize();
    const idx = verts.map((v, i) => [v.dot(n), i]).sort((a, b) => b[0] - a[0]).slice(0, k).map(x => x[1]);
    const c = V(0, 0, 0); idx.forEach(i => c.add(verts[i])); c.divideScalar(k);
    return { n, c, idx, k };
  });
}

function c60() {
  const raw = [];
  for (const b of [[0, 1, 3 * PHI], [1, 2 + PHI, 2 * PHI], [PHI, 2, PHI * PHI * PHI]]) for (const p of evenPerms(b)) raw.push(...signs(p));
  const verts = uniq(raw);
  const edges = edgesByLen(verts, 2);
  const R = verts[0].length(); verts.forEach(v => v.divideScalar(R));
  const pd = uniq(evenPerms([0, 1, PHI]).flatMap(signs)), hd = uniq([...signs([1, 1, 1]), ...evenPerms([0, 1 / PHI, PHI]).flatMap(signs)]);
  const faces = [...facesFromDirs(verts, pd, 5).map(f => ({ ...f, pent: true })), ...facesFromDirs(verts, hd, 6)];
  return { verts, edges, faces };
}

// a polyhedron padded to 60 atoms, ball-and-stick: big corner atoms, one small atom mid-edge, continuous rods.
// The atoms left over hide inside the corners (scale 0): when the shape morphs they fly out and attach.
function padded(verts, edges, faces) {
  const pos = verts.map(v => v.clone()), bonds = [], sc = verts.map(() => 1.15);
  edges.forEach(([a, b]) => {
    const m = verts[a].clone().lerp(verts[b], .5); pos.push(m); sc.push(.55); const id = pos.length - 1;
    bonds.push([a, id], [id, b]);
  });
  let k = 0;
  while (pos.length < NA) { pos.push(verts[k % verts.length].clone()); sc.push(0); k++; }
  return { pos, bonds, faces, sc, rod: .95, corners: verts.map(v => v.clone()) };
}

function cube() {
  const verts = signs([1, 1, 1]).map(a => V(...a).normalize());
  const edges = edgesByLen(verts, 2 / Math.sqrt(3));
  const h = 1 / Math.sqrt(3);
  const faces = [V(0, 0, 1), V(1, 0, 0), V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0)].map(n => ({ n, c: n.clone().multiplyScalar(h), k: 4 }));
  return padded(verts, edges, faces);
}
function tetra() {
  const verts = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(a => V(...a).normalize());
  const edges = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) edges.push([i, j]);
  const faces = verts.map(v => ({ n: v.clone().negate(), c: v.clone().negate().multiplyScalar(1 / 3), k: 3 }));
  return padded(verts, edges, faces);
}
function octa() {
  const verts = [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)];
  const edges = edgesByLen(verts, Math.SQRT2);
  const faces = signs([1, 1, 1]).map(a => { const n = V(...a).normalize(); return { n, c: V(...a).multiplyScalar(1 / 3), k: 3 }; });
  return padded(verts, edges, faces);
}

const C = c60();
// scale so the shapes read at a similar visual mass
export const SHAPES = [
  { name: 'fullerene', S: 1.45, pos: C.verts, bonds: C.edges, faces: C.faces, core: 'sphere', sc: C.verts.map(() => 1), rod: 1 },
  { name: 'cube', S: 1.78, ...cube(), core: 'box' },
  { name: 'pyramid', S: 2.05, ...tetra(), core: 'tetra' },
  { name: 'octa', S: 1.85, ...octa(), core: 'octa' },
];
SHAPES.forEach(s => { s.pos = s.pos.map(p => p.clone().multiplyScalar(s.S)); if (s.corners) s.corners = s.corners.map(p => p.clone().multiplyScalar(s.S)); s.faces.forEach(f => { f.c = f.c.clone().multiplyScalar(s.S); }); });
export const C60 = SHAPES[0];

// BFS depth from atom 0: bonds grow outward like neurons reaching for each other
export function bfsDepth(bonds, n = NA) {
  const adj = Array.from({ length: n }, () => []); bonds.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
  const d = new Array(n).fill(-1); d[0] = 0; const q = [0];
  while (q.length) { const a = q.shift(); for (const b of adj[a]) if (d[b] < 0) { d[b] = d[a] + 1; q.push(b); } }
  const mx = Math.max(...d); return d.map(x => x / mx);
}

// greedy nearest assignment: atom i (at from[i]) -> target index
export function assign(from, to) {
  const n = from.length, used = new Array(n).fill(false), res = new Array(n);
  const order = [...Array(n).keys()].sort((a, b) => to[b].length() - to[a].length());
  const dirs = from.map(p => p.clone().normalize());
  for (const t of order) {
    const td = to[t].clone().normalize(); let best = -1, bd = -1e9;
    for (let i = 0; i < n; i++) if (!used[i]) { const s = dirs[i].dot(td); if (s > bd) { bd = s; best = i; } }
    used[best] = true; res[best] = t;
  }
  return res; // res[atom] = target index
}
