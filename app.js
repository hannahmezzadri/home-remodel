// Camera, touch controls, tap-to-walk, room picker and guided tour.
import * as THREE from 'three';
import { rooms, tour, outside, yard, places, HEIGHTS } from './layout.js';
import { build, roomAt, heightAt, levelAt } from './house.js';
import { shared } from './look.js';
import { grass, treeline } from './outdoors.js';
const $ = i => document.getElementById(i), EYE = 5.3, R = .5, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fail = t => { $('load').style.display = 'grid'; $('load').querySelector('span').textContent = t; };
await new Promise(r => setTimeout(r, 30));

const touch = matchMedia('(pointer: coarse)').matches; // phones and tablets get lighter settings
let gl; try { gl = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { fail('This browser can\u2019t show 3D. Try the page in Safari or Chrome.'); throw e; }
let ratio = Math.min(devicePixelRatio || 1, 2); gl.setPixelRatio(ratio); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, .12, 420); cam.rotation.order = 'YXZ'; scene.background = new THREE.Color('#b4d2e6'); scene.fog = new THREE.Fog('#cfdde6', 110, 420);
const sun = new THREE.DirectionalLight('#ffe9c9', 7.4); sun.position.set(-62, 63, 58); sun.target.position.set(18, 0, 6); sun.castShadow = true; sun.shadow.mapSize.setScalar(touch ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 46, bottom: -46, near: 5, far: 190 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(sun, sun.target);
gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1;
treeline(scene, HEIGHTS.ground);
const baking = new URLSearchParams(location.search).has('bake') ? {} : null, { colliders, doors, mirrors, sets, saved } = await build(scene, baking); gl.shadowMap.needsUpdate = true;
// ---- sky and reflections: shiny things outside mirror the sky; inside, each floor mirrors one of its own rooms ----
const pm = new THREE.PMREMGenerator(gl), env = (i, t) => { for (const m of sets[i]) if (m.isMeshStandardMaterial) m.envMap = t; };
const sky = await new Promise(ok => new THREE.TextureLoader().load('./tex/sky.webp', ok, undefined, () => ok(null)));
if (sky) { sky.colorSpace = THREE.SRGBColorSpace; sky.mapping = THREE.EquirectangularReflectionMapping; scene.background = sky; const t = pm.fromEquirectangular(sky).texture; for (const i of [0, 1, 2, 3]) env(i, t); }
// the room you walk into is captured once, then mirrored in its own floors, counters and metal; the last few rooms are kept
const lawn = baking ? null : grass(gl, scene, sun, { x0: -34, y0: -58, x1: 84, y1: 60, ground: HEIGHTS.ground, count: touch ? 9000 : 26000, patch: touch ? 34 : 50 });
const seen = new Map(), KEEP = touch ? 4 : 9; let inRoom = '', base = [];
const bounds = r => { const xs = r.p.filter((_, k) => k % 2 === 0), ys = r.p.filter((_, k) => k % 2); return [Math.min(...xs), r.f, Math.min(...ys), Math.max(...xs), r.c, Math.max(...ys)]; };
function capture(x, h, y, size = touch ? 128 : 256) { const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), c = new THREE.CubeCamera(.1, 200, rt), v = lawn?.mesh.visible; if (lawn) lawn.mesh.visible = false; c.position.set(x, h, y); c.update(gl, scene); if (lawn) lawn.mesh.visible = v; const t = pm.fromCubemap(rt.texture); rt.dispose(); return t; }
function rooms3() { const box = shared.roomLo.value.x; shared.roomLo.value.x = 1e4; for (const [, q] of seen) q.t.dispose(); seen.clear(); inRoom = ''; base = [[0, 14, 8, -3.6], [1, 14, 12, 4.6], [2, 26, 16, 13.5]].map(([i, x, y, h]) => { const r = stopRoom(i); return capture(r ? r[0] : x, h, r ? r[1] : y).texture; }); base.forEach((t, i) => env(i, t)); shared.roomLo.value.x = box; }
function mirrorRoom() {
  const r = roomAt(me.l, me.x, me.y), id = r ? r.id : ''; if (id === inRoom || !base.length || !r) return; inRoom = id; const b = bounds(r), big = (b[3] - b[0]) * (b[5] - b[2]) > 40 && r.c - r.f > 6 && r.c - r.f < 11, lo = shared.roomLo.value, hi = shared.roomHi.value;
  if (!big) { lo.x = 1e4; env(me.l, base[me.l]); return; } // stairs and closets use the general one
  let q = seen.get(id); if (!q) { const e = [(b[0] + b[3]) / 2, b[1] + 5, (b[2] + b[5]) / 2]; if (roomAt(r.l, e[0], e[2]) !== r) { e[0] = r.v ? r.v[0] : e[0]; e[2] = r.v ? r.v[1] : e[2]; } lo.x = 1e4; q = { t: capture(...e), e }; if (seen.size >= KEEP) { const k = seen.keys().next().value; seen.get(k).t.dispose(); seen.delete(k); } } else seen.delete(id); seen.set(id, q);
  env(me.l, q.t.texture); lo.fromArray(b); hi.fromArray(b, 3); shared.roomEye.value.fromArray(q.e); dirty = Math.max(dirty, 1);
}
const stopRoom = i => { const r = rooms.find(r => r.id === ['rec', 'living', 'main'][i]); if (!r) return null; const xs = r.p.filter((_, k) => k % 2 === 0), ys = r.p.filter((_, k) => k % 2); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
gl.domElement.addEventListener('webglcontextrestored', () => { for (const m of mirrors) m.done = 0; lawn?.survey(); if (sky) rooms3(); gl.shadowMap.needsUpdate = true; dirty = 1; });

// ---- where you can stand ----
const me = { l: 1, x: 22, y: 21.6, yaw: 0, pitch: 0, h: 0 }, lot = outside.lot;
function blocked(l, x, y, r = R) {
  if (l === 1) { if (x < lot.x0 + 1 || x > lot.x1 - 1 || y < lot.y0 + 1 || y > 86) return true; } else if (!roomAt(l, x, y)) return true;
  for (const c of colliders[l]) { const dx = x - Math.max(c[0], Math.min(c[2], x)), dy = y - Math.max(c[1], Math.min(c[3], y)); if (dx * dx + dy * dy < r * r) return true; }
  return false;
}
// shortest way round walls and furniture, across floors
const G = .4, W = 180, HH = 332, X0 = lot.x0, Y0 = lot.y0, memo = new Map(), key = (l, i, j) => (l * HH + j) * W + i;
const free = (l, i, j) => { const k = key(l, i, j); let v = memo.get(k); if (v === undefined) memo.set(k, v = i >= 0 && j >= 0 && i < W && j < HH && !blocked(l, X0 + i * G, Y0 + j * G)); return v; };
const near = (l, x, y) => { const a = Math.round((x - X0) / G), b = Math.round((y - Y0) / G); for (let r = 0; r < 9; r++) { let best, bd = 1e9; for (let i = a - r; i <= a + r; i++) for (let j = b - r; j <= b + r; j++) if (free(l, i, j)) { const q = [X0 + i * G, Y0 + j * G], d = Math.hypot(q[0] - x, q[1] - y) + (roomAt(l, ...q) === roomAt(l, x, y) ? 0 : 3); if (d < bd) { bd = d; best = [l, i, j]; } } if (best) return best; } };
function route(a, b) {
  const s = near(a.l, a.x, a.y), t = near(b.l, b.x, b.y); if (!s || !t) return null; const end = key(...t), g = new Map([[key(...s), 0]]), from = new Map(), heap = [[0, ...s]];
  const est = (l, i, j) => l === t[0] ? Math.hypot(i - t[1], j - t[2]) : 0;
  const push = n => { let i = heap.push(n) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= n[0]) break; heap[i] = heap[p]; i = p; } heap[i] = n; };
  const pop = () => { const top = heap[0], n = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= n[0]) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return top; };
  while (heap.length) {
    const [, l, i, j] = pop(), k = key(l, i, j); if (k === end) { const p = []; let q = k; while (q !== undefined) { p.push({ l: Math.floor(q / W / HH), x: X0 + (q % W) * G, y: Y0 + (Math.floor(q / W) % HH) * G }); q = from.get(q); } p.reverse(); p.push(b.exact && !blocked(b.l, b.x, b.y) ? b : p.at(-1)); return smooth(p); }
    const c = g.get(k); for (let di = -1; di < 2; di++) for (let dj = -1; dj < 2; dj++) if (di || dj) { const a = i + di, d = j + dj; if (!free(l, a, d) || di && dj && !(free(l, a, j) && free(l, i, d))) continue; const m = levelAt(l, X0 + a * G, Y0 + d * G); if (m !== l && !free(m, a, d)) continue; const n = key(m, a, d), e = c + Math.hypot(di, dj); if (e < (g.get(n) ?? 1e9)) { g.set(n, e); from.set(n, k); push([e + est(m, a, d), m, a, d]); } }
  } return null;
}
const clear = (a, b) => { if (a.l !== b.l) return false; const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / .15); for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; if (blocked(a.l, x, y, R - .02) || levelAt(a.l, x, y) !== a.l) return false; } return true; };
function smooth(p) { const o = [p[0]]; let i = 0; while (i < p.length - 1) { let j = Math.min(p.length - 1, i + 60); while (j > i + 1 && !clear(p[i], p[j])) j--; o.push(p[j]); i = j; } return o; }

// ---- moving ----
let path = null, dirty = 1, onArrive = null, dragging = 0; const keys = {}, joy = { x: 0, y: 0 };
const turn = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
function step(dx, dy) { for (const [a, b] of [[dx, 0], [0, dy]]) if ((a || b) && !blocked(me.l, me.x + a, me.y + b, R - .04)) { me.x += a; me.y += b; } me.l = levelAt(me.l, me.x, me.y); }
function place(l, x, y, deg) { me.l = l; me.x = x; me.y = y; if (deg !== undefined) me.yaw = deg * Math.PI / 180; me.pitch = innerWidth < innerHeight ? -.17 : -.08; me.h = heightAt(l, x, y); path = null; dirty = 2; }
function visit(r) { const [x, y, d] = r.v, s = near(r.l, x, y), ok = !blocked(r.l, x, y); place(r.l, ok ? x : X0 + s[1] * G, ok ? y : Y0 + s[2] * G, d); }
function jump(r) { endTour(); $('fade').style.opacity = 1; setTimeout(() => { visit(r); $('fade').style.opacity = 0; }, still ? 0 : 230); }
let shown = ''; const FLOORS = ['Basement', 'First floor', 'Second floor'], TABS = [...FLOORS, 'Backyard', 'Front yard'], inFront = () => me.y > 14, stopAt = id => rooms.find(r => r.id === id) || places.find(r => r.id === id);
function label() { const r = roomAt(me.l, me.x, me.y), n = r ? r.name : inFront() ? 'Front yard' : 'Backyard', f = r ? FLOORS[me.l] : 'Outdoors', k = n + f; if (k === shown) return; shown = k; $('place').innerHTML = ''; $('place').append(n, Object.assign(document.createElement('small'), { textContent: f })); }

function update(dt) {
  let moving = 0; const f = (keys.ArrowUp || keys.w ? 1 : 0) - (keys.ArrowDown || keys.s ? 1 : 0) - joy.y, s = (keys.d ? 1 : 0) - (keys.a ? 1 : 0) + joy.x * .75, t = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0);
  if (t) { me.yaw -= t * dt * 1.7; moving = 1; }
  if (Math.abs(f) + Math.abs(s) > .05) { if (tourAt >= 0) endTour(); path = null; const v = 6.2 * dt, c = Math.cos(me.yaw), n = Math.sin(me.yaw); step((n * f + c * s) * v, (-c * f + n * s) * v); moving = 1; }
  else if (path) {
    let left = (tourAt >= 0 ? 5 : 6.5) * dt; moving = 1; while (left > 0 && path.length) { const q = path[0], dx = q.x - me.x, dy = q.y - me.y, d = Math.hypot(dx, dy); if (d <= left) { me.x = q.x; me.y = q.y; me.l = q.l; path.shift(); left -= d; } else { me.x += dx / d * left; me.y += dy / d * left; left = 0; } }
    let ax = 0, ay = 0, at = 0, px = me.x, py = me.y; for (const q of path) { const d = Math.hypot(q.x - px, q.y - py); at += d; ax = q.x - me.x; ay = q.y - me.y; px = q.x; py = q.y; if (at > 3) break; }
    if (!dragging && Math.hypot(ax, ay) > 1) { me.yaw += turn(me.yaw, Math.atan2(ax, -ay)) * Math.min(1, dt * 2.6); me.pitch += ((innerWidth < innerHeight ? -.15 : -.06) - me.pitch) * Math.min(1, dt * 2); }
    if (!path.length) { path = null; const a = onArrive; onArrive = null; a?.(); }
  }
  if (aim !== null && !path && !dragging) { const d = turn(me.yaw, aim); if (Math.abs(d) > .01) { me.yaw += d * Math.min(1, dt * 2.4); moving = 1; } else aim = null; }
  const h = heightAt(me.l, me.x, me.y); if (Math.abs(h - me.h) > .002) { me.h += (h - me.h) * Math.min(1, dt * 12); moving = 1; }
  return moving;
}
function size() { const w = innerWidth, h = innerHeight; gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 78 : 62; cam.updateProjectionMatrix(); dirty = 1; }
addEventListener('resize', size);
// ---- mirrors: each takes one picture of its room when you first come near, then bends it to your viewpoint, so walking past costs almost nothing ----
for (const m of mirrors) {
  const xs = m.room.p.filter((_, i) => i % 2 === 0), ys = m.room.p.filter((_, i) => i % 2), x = m.ax === 'x', at = d => x ? new THREE.Vector3(m.off + m.s * d, m.z, m.m) : new THREE.Vector3(m.m, m.z, m.off + m.s * d);
  m.rt = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType }); m.eye = new THREE.CubeCamera(.1, 200, m.rt); m.eye.position.copy(at(1.3));
  const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: m.rt.texture }, eye: { value: at(1.3) }, lo: { value: new THREE.Vector3(Math.min(...xs), m.room.f, Math.min(...ys)) }, hi: { value: new THREE.Vector3(Math.max(...xs), m.room.c, Math.max(...ys)) }, n: { value: x ? new THREE.Vector3(m.s, 0, 0) : new THREE.Vector3(0, 0, m.s) } },
    vertexShader: 'varying vec3 p; void main() { vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform samplerCube map; uniform vec3 eye, lo, hi, n; varying vec3 p; void main() { vec3 r = reflect(normalize(p - cameraPosition), n); r += (1. - step(1e-4, abs(r))) * 1e-4; vec3 a = max((lo - p) / r, (hi - p) / r); float t = max(min(a.x, min(a.y, a.z)), 0.); gl_FragColor = vec4(textureCube(map, p + r * t - eye).rgb * vec3(.95, .97, .97), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  m.mesh = new THREE.Mesh(m.round ? new THREE.CircleGeometry(m.w / 2, 48) : new THREE.PlaneGeometry(m.w, m.h), mat); m.mesh.position.copy(at(0)); m.mesh.rotation.y = x ? m.s * Math.PI / 2 : m.s > 0 ? 0 : Math.PI; m.mesh.visible = false; scene.add(m.mesh);
}
function reflect() { let best, bd = 24; for (const m of mirrors) if (!m.done && m.l === me.l) { const d = Math.hypot(m.mesh.position.x - me.x, m.mesh.position.z - me.y); if (d < bd) { bd = d; best = m; } } if (!best) return; best.mesh.visible = false; best.eye.update(gl, scene); best.done = 1; best.mesh.visible = true; dirty = Math.max(dirty, 2); }
// closed doors open as you come near and shut again behind you
function swing(dt) { let m = 0; for (const d of doors.auto || []) { const along = d.ax === 'x' ? me.y : me.x, off = (d.ax === 'x' ? me.x : me.y) - d.c, dist = Math.hypot(Math.max(d.a - along, 0, along - d.b), off); let want = Math.abs(me.h - d.z0) < 4 && dist < (d.near || 2.9) + (d.want || d.shut ? .7 : 0) ? 1 : 0; if (!want) d.shut = 0; else if (d.shut) want = 0; d.want = want; if (d.t !== want) { d.t = want ? Math.min(1, d.t + dt / (d.time || .32)) : Math.max(0, d.t - dt / (d.time || .5)); d.set(d.t * d.t * (3 - 2 * d.t)); m = 1; } } return m; }
function draw() { reflect(); mirrorRoom(); lawn?.follow(me.x, me.y, !roomAt(me.l, me.x, me.y)); cam.position.set(me.x, me.h + EYE, me.y); cam.rotation.set(me.pitch, -me.yaw, 0); gl.render(scene, cam); label(); }
let last = 0, slow = 0, live = 1; function loop(t) {
  if (!live) return; requestAnimationFrame(loop); const gap = t - last, dt = Math.min(.05, gap / 1000 || .016); last = t; const m = update(dt) | swing(dt); if (!m && !dirty) return; dirty = Math.max(0, dirty - 1);
  if (m && gap > 27 && gap < 200) { if (++slow > 40 && ratio > 1) { ratio = Math.max(1, ratio - .35); gl.setPixelRatio(ratio); size(); slow = 0; } } else slow = Math.max(0, slow - 1); // soften the picture if the phone struggles
  draw();
}

// ---- touch, mouse, keys ----
const cv = $('c'); let ptr = null; const hideHint = () => { $('hint').style.opacity = 0; };
cv.addEventListener('pointerdown', e => { if (ptr) return; cv.setPointerCapture(e.pointerId); ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: e.timeStamp, far: 0 }; });
cv.addEventListener('pointermove', e => { if (!ptr || e.pointerId !== ptr.id) return; const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y; ptr.x = e.clientX; ptr.y = e.clientY; if (Math.hypot(ptr.x - ptr.sx, ptr.y - ptr.sy) > 9) ptr.far = 1; if (!ptr.far) return; dragging = 1; aim = null; hideHint(); const k = 1.5 * cam.fov * Math.PI / 180 / innerHeight; me.yaw -= dx * k; me.pitch = Math.max(-1.25, Math.min(1.25, me.pitch + dy * k)); dirty = 1; });
const up = e => { if (!ptr || e.pointerId !== ptr.id) return; const p = ptr; ptr = null; dragging = 0; if (e.type === 'pointerup' && !p.far && e.timeStamp - p.t < 600) tapAt(p.x, p.y); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
function floorAt(px, py) { // follow the line of sight until it meets a floor or a wall
  draw(); const d = new THREE.Vector3(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, .5).unproject(cam).sub(cam.position).normalize(); let l = me.l, x = me.x, y = me.y, h = me.h + EYE, good = { l, x, y };
  for (let i = 0; i < 700; i++) { x += d.x * .1; y += d.z * .1; h += d.y * .1; const n = levelAt(l, x, y), f = heightAt(n, x, y); if (h > f + 9) break; if (walls(l, x, y)) break; if (!roomAt(n, x, y) && n !== 1) break; l = n; good = { l, x, y }; if (h <= f) return good; } return Math.hypot(good.x - me.x, good.y - me.y) > 1.5 ? good : null; }
const thin = [0, 1, 2].map(l => colliders[l].filter(c => Math.min(c[2] - c[0], c[3] - c[1]) < .45 && Math.max(c[2] - c[0], c[3] - c[1]) > .5)); const walls = (l, x, y) => thin[l].some(c => x > c[0] && x < c[2] && y > c[1] && y < c[3]);
const ray = new THREE.Raycaster(); // tapping the trash box lid from close by closes it, or lifts it again
function tapLid(px, py) { const d = (doors.auto || []).find(d => d.lid); if (!d || me.l !== d.l || Math.hypot(me.x - d.c, me.y - (d.a + d.b) / 2) > 7) return 0; const r = gl.domElement.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((px - r.left) / r.width * 2 - 1, 1 - (py - r.top) / r.height * 2), cam); const h = ray.intersectObject(d.lid, true)[0]; if (!h || h.distance > 9) return 0; d.shut = d.shut ? 0 : 1; dirty = Math.max(dirty, 2); return 1; }
function tapAt(px, py) { hideHint(); if (tourAt >= 0) endTour(); if (tapLid(px, py)) return; const q = floorAt(px, py); if (!q) return; const p = route(me, { ...q, exact: 1 }); if (p) { path = p.slice(1); onArrive = null; aim = null; mark(p.at(-1)); } }
const ring = new THREE.Mesh(new THREE.RingGeometry(.36, .5, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9, depthWrite: false })); ring.visible = false; scene.add(ring); let rt; const mark = q => { ring.position.set(q.x, heightAt(q.l, q.x, q.y) + .07, q.y); ring.visible = true; dirty = 1; clearTimeout(rt); rt = setTimeout(() => { ring.visible = false; dirty = 1; }, 1200); };
const st = $('stick'), nub = st.firstElementChild; let sid = null; const joyMove = e => { const b = st.getBoundingClientRect(), r = b.width / 2; let x = (e.clientX - b.left - r) / (r * .72), y = (e.clientY - b.top - r) / (r * .72); const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } joy.x = Math.abs(x) < .12 ? 0 : x; joy.y = Math.abs(y) < .12 ? 0 : y; nub.style.transform = `translate(${x * r * .55}px,${y * r * .55}px)`; };
st.addEventListener('pointerdown', e => { sid = e.pointerId; st.setPointerCapture(sid); hideHint(); joyMove(e); }); st.addEventListener('pointermove', e => { if (e.pointerId === sid) joyMove(e); }); for (const k of ['pointerup', 'pointercancel']) st.addEventListener(k, () => { sid = null; joy.x = joy.y = 0; nub.style.transform = ''; });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest?.('#sheet')) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => { if (e.key === 'Escape') { sheet(0); return; } const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (open || e.metaKey || e.ctrlKey) return; if (/^Arrow|^[wasd]$/.test(k)) { keys[k] = 1; hideHint(); e.preventDefault(); } }); addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });

// ---- rooms and floor plan ----
let open = 0, tab = 1; const SHORT = { finished: 'Playroom|TV side', rec: 'Playroom', boiler: 'Boiler|room', bback: 'Open|loop', dining: 'Dining', living: 'Living|room', half: 'Half|bath', coat: 'Hall', pantry: 'Pantry', mud: 'Mudroom', main: 'Main|bedroom', walkin: 'Walk-in|closet', mbath: 'New main|bath', laundry: 'Laundry', hall: 'Hall', newbed: 'New|bedroom', jack: 'Hall bath', closet2: 'Walk-in|closet', closet4: 'Work|nook', front: 'Front right|bedroom', entry: 'Entry', kitchen: 'Kitchen', garage: 'Garage', stair: 'Stairs', void: 'Stairs', bstair: 'Stairs' }, POS = { rec: [22.4, 4.6], boiler: [29.6, 11], hall: [17.5, 7.4], jack: [27.9, 9.8], coat: [27.3, -5.3], kitchen: [9, 1.5], finished: [5.7, 9] };
const COMPASS = () => `<g transform="translate(${me.x} ${me.y}) rotate(${me.yaw * 180 / Math.PI})"><path d="M0 -4.2L1.9 -.8H-1.9Z" fill="#d8602f"/><circle r="1.7" fill="#d8602f" stroke="#fff" stroke-width=".45"/></g>`;
function yardPlan(front) { // the yard map: lawn, house, paths and trees, with a dot for each stop
  const q = (x0, y0, x1, y1, f, o = '') => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${f}" ${o}/>`, S = 'stroke="#40535f" stroke-width=".4"', { house: h, garage: g, landing: L, stoop: P, mudSteps: M, front: A } = outside, t = yard.table, F = '#cbd9b6', fence = 'fill="none" stroke="#fff" stroke-width=".9"', c = yard.gate;
  $('plan').setAttribute('viewBox', front ? '-13 6 74 84' : '-13 -49 74 72'); $('plan').setAttribute('class', 'yard');
  $('plan').innerHTML = q(-13, -49, 61, 90, F, 'data-lawn="1"') + (front ? q(-13, A.walk, 61, A.verge, '#d8d4ca') + q(-13, A.curb, 61, 90, '#a9aaa8') + q(A.drive[0], g.y1, 42.8, 22, '#b7b7b4') + q(A.drive[0], 21.5, A.drive[1], A.curb, '#b7b7b4') + A.pavers.map(r => q(...r, '#d3cfc4')).join('') + yard.gravel.map(r => q(...r, '#b9b4a8')).join('') + A.trees.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#8fb070"/>`).join('') + `<circle cx="${A.cherry[0]}" cy="${A.cherry[1]}" r="2" fill="#f0c3cf"/>` + q(P.x0, P.y0, P.x1, P.end, '#d8d4ca') + '<text class="q" x="23" y="74">Street</text>' : '')
    + yard.patio.concat(yard.path).map(r => q(...r, '#d3cfc4')).join('') + (yard.pool ? q(yard.pool.x0, yard.pool.y0, yard.pool.x1, yard.pool.y1, '#5fb3c9', 'stroke="#41605c" stroke-width=".7"') : '') + (yard.storage ? q(yard.storage.x0, yard.storage.y0, yard.storage.x1, yard.storage.y1, '#4f6f86', 'stroke="#fff" stroke-width=".3"') : '') + yard.strips.concat(yard.beds).map(r => q(...r, '#8fae74')).join('') + q(yard.pergola.x0, yard.pergola.y0, yard.pergola.x1, yard.pergola.y1, '#fbfaf5', 'fill-opacity=".75" stroke="#fff" stroke-width=".5"') + q(L.x0, L.end, L.x1, L.y1, '#d8d4ca') + q(M.x0, M.y0, M.x1 + 2, M.y1, '#a39c8f')
    + q(h.x0, h.y0, h.x1, h.y1, '#f1ecdf', S) + q(29.6, -10, 32.2, 0, '#f1ecdf') + q(g.x0, g.y0, g.x1, g.y1, '#f1ecdf', S) + q(32.2, -9.5, 38.9, -8, '#f1ecdf', S) + `<text class="q" x="16" y="${front ? 18.5 : 8}">House</text><text class="q" x="37.8" y="${front ? 15.6 : 8}">Garage</text>`
    + `<path d="M${lot.x0} 2V${lot.y0}H${lot.x1}V14H${c.x1}M${c.x0} 14H43.4M${lot.x0} 2H0" ${fence}/>` + q(t.x0, t.y0, t.x1, t.y1, '#a87647') + q(yard.trash.x0, yard.trash.y0, yard.trash.x1, yard.trash.y1, '#a98260')
    + (({ x, y, size: w, slide, ramp, beam, scale: k }) => `<g transform="translate(${(x + w / 2) * (1 - k)} ${(y + w / 2) * (1 - k)}) scale(${k})">` + q(x - ramp, y + .5, x, y + w - .5, '#a5714d') + q(x, y, x + w, y + w, '#7d5a40') + q(x + w, y + w / 2 - .3, x + w + beam, y + w / 2 + .3, '#7d5a40') + q(x + w + beam, y + w / 2 - 3, x + w + beam + .6, y + w / 2 + 3, '#7d5a40') + q(x + w / 2 - .9, y + w, x + w / 2 + .9, y + w + slide, '#79c3ea') + '</g>')(yard.playset) + q(yard.grill.x - 2.3, yard.grill.y - .85, yard.grill.x + 2.3, yard.grill.y + .95, '#4a4d50') + `<circle cx="${yard.pine.x}" cy="${yard.pine.y}" r="6" fill="#3f6a45"/><circle cx="${yard.hydrangea[0]}" cy="${yard.hydrangea[1]}" r="1.9" fill="#f3f3e6" stroke="#6a9654" stroke-width=".5"/>` + yard.maples.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#8fb070"/>`).join('') + yard.greenGiants.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="#4e7c45"/>`).join('')
    + places.filter(p => p.yard === (front ? 'front' : 'back')).map(p => { const w = p.name.length * 1.32 + 2.4; return `<g class="t" data-p="${p.id}"><path d="M${p.m}L${p.at}" stroke="transparent" stroke-width="5"/><circle cx="${p.m[0]}" cy="${p.m[1]}" r="4.4" fill="transparent"/><circle cx="${p.m[0]}" cy="${p.m[1]}" r="1.3" fill="#2f5d7c" stroke="#fff" stroke-width=".4"/><rect x="${p.at[0] - w / 2}" y="${p.at[1] - 2.2}" width="${w}" height="4.4" rx="1.4" fill="#2f5d7c"/><text x="${p.at[0]}" y="${p.at[1] + .9}">${p.name}</text></g>`; }).join('') + (!roomAt(me.l, me.x, me.y) && inFront() === front ? COMPASS() : ''); }
function tabRow() { $('tabs').innerHTML = TABS.map((f, i) => `<button data-t="${i}" aria-pressed="${i === tab}">${f}</button>`).join(''); }
function plan() { tabRow(); $('plan').setAttribute('aria-label', tab > 2 ? TABS[tab] + ' map. Tap a name to go there, or tap any open spot.' : 'Floor plan. Tap a room to go there.'); if (tab > 2) return yardPlan(tab === 4); $('plan').removeAttribute('class'); const rs = rooms.filter(r => r.l === tab), xs = rs.flatMap(r => r.p.filter((_, i) => i % 2 === 0)), ys = rs.flatMap(r => r.p.filter((_, i) => i % 2)), x0 = Math.min(...xs) - .6, y0 = Math.min(...ys) - .6, b = [x0, y0, Math.max(...xs) + .6 - x0, Math.max(...ys) + .6 - y0]; /* always the whole floor, however the rooms change */ $('plan').setAttribute('viewBox', b.join(' ')); $('plan').innerHTML = rs.map(r => { const c = POS[r.id] || [r.cx, r.cy], t = (SHORT[r.id] || '').split('|'); return `<g class="${r.v ? 't' : ''}" data-r="${r.id}"><polygon class="r" points="${r.p.join(' ')}" fill="${r.n ? '#cfe2ee' : '#f1ecdf'}"/>${t.map((s, i) => `<text x="${c[0]}" y="${c[1] + .45 + (i - (t.length - 1) / 2) * 1.5}">${s}</text>`).join('')}</g>`; }).join('') + (me.l === tab && roomAt(me.l, me.x, me.y) ? `<g transform="translate(${me.x} ${me.y}) rotate(${me.yaw * 180 / Math.PI})"><path d="M0 -2.1L.95 -.4H-.95Z" fill="#d8602f"/><circle r=".9" fill="#d8602f" stroke="#fff" stroke-width=".25"/></g>` : ''); }
function sheet(v) { open = v; $('sheet').style.display = v ? 'block' : 'none'; if (v) { tab = roomAt(me.l, me.x, me.y) ? me.l : inFront() ? 4 : 3; plan(); $('close').focus({ preventScroll: true }); } else dirty = 1; }
$('map').onclick = () => { endTour(); hideHint(); sheet(1); }; $('close').onclick = () => sheet(0); $('tabs').onclick = e => { const t = e.target.dataset.t; if (t) { tab = +t; plan(); } }; $('plan').onclick = e => { if (tab > 2) { const p = places.find(p => p.id === e.target.closest('g')?.dataset.p); if (p) { sheet(0); return jump(p); }
  const k = $('plan').getScreenCTM().inverse(), x = k.a * e.clientX + k.e, y = k.d * e.clientY + k.f; if (roomAt(1, x, y) || blocked(1, x, y)) return; sheet(0); return jump({ l: 1, v: [x, y, Math.atan2(21 - x, y - 7) * 180 / Math.PI] }); } // any open spot, facing the house
  const r = rooms.find(r => r.id === e.target.closest('g')?.dataset.r); if (r?.v) { sheet(0); jump(r); } };

// ---- guided tour ----
let tourAt = -1, tt, aim = null;
function endTour() { tourAt = -1; clearTimeout(tt); $('say').style.display = 'none'; $('tour').style.display = ''; path = null; onArrive = null; aim = null; }
function stop(i, leap) { clearTimeout(tt); if (i >= tour.length) return endTour(); tourAt = i; const r = stopAt(tour[i][0]), say = () => { $('say').firstElementChild.textContent = tour[i][1]; }; aim = null; const there = () => { say(); aim = r.v[2] * Math.PI / 180; tt = setTimeout(() => { aim = me.yaw + .5; }, 2600); const t2 = setTimeout(() => stop(i + 1), 6200); const c = tt; tt = t2; void c; };
  if (leap || still) { $('fade').style.opacity = 1; path = null; setTimeout(() => { if (tourAt !== i) { $('fade').style.opacity = 0; return; } visit(r); $('fade').style.opacity = 0; there(); }, 230); return; }
  const p = route(me, { l: r.l, x: r.v[0], y: r.v[1], exact: 1 }); if (!p) return stop(i, 1); $('say').firstElementChild.textContent = 'Walking to: ' + r.name.toLowerCase(); path = p.slice(1); onArrive = there; }
$('tour').onclick = () => { hideHint(); $('tour').style.display = 'none'; $('say').style.display = 'block'; stop(0, 1); }; $('next').onclick = () => stop(tourAt + 1, 1); $('stop').onclick = endTour;

// ---- start ----
window.walk = { baking, saved, sun, sets, me, colliders, rooms, places, route, blocked, near, place, visit, draw, update, tapAt, floorAt, doors, swing, cam, gl, tour, scene, lawn, pause: () => { live = 0; }, get path() { return path; }, set path(v) { path = v; } };
size(); lawn?.survey(); if (sky && !baking) rooms3(); visit(rooms.find(r => r.id === 'kitchen')); draw(); $('load').remove(); requestAnimationFrame(loop); setTimeout(hideHint, 9000);
