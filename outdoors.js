// Extras that make outside look real: blades of grass around you, and a line of trees in the distance.
import * as THREE from 'three';

// trees on the horizon, two rings so the edge doesn't look flat
export function treeline(scene, ground) {
  const t = new THREE.TextureLoader().load('./tex/treeline.webp', () => { t.needsUpdate = true; }); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  for (const [r, h, n, off, c] of [[205, 36, 5, .3, .34], [165, 23, 5, 0, .14]]) {
    const m = new THREE.MeshBasicMaterial({ map: t.clone(), alphaTest: .4, side: THREE.BackSide, alphaToCoverage: true }); m.map.repeat.set(n, 1); m.map.offset.x = off;
    m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb * 1.9, vec3(.56, .67, .74), ${c});`); }; m.customProgramCacheKey = () => 'far' + c; // paler with distance
    const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 72, 1, true), m); q.position.set(22, ground + h / 2 - .5, 5); scene.add(q);
  }
}

// grass: one patch of tufts that follows you. A top-down picture of the yard, taken once, says where there is lawn and how high it is.
export function grass(gl, scene, sun, { x0, y0, x1, y1, ground, count, patch }) {
  const N = 1024, map = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), w = x1 - x0, d = y1 - y0;
  const top = new THREE.OrthographicCamera(-w / 2, w / 2, d / 2, -d / 2, .01, 8); top.position.set((x0 + x1) / 2, ground + .8, (y0 + y1) / 2); top.rotation.x = -Math.PI / 2;
  const cover = on => new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float h; void main() { h = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying float h; void main() { gl_FragColor = vec4(h, ${on}., 0., 1.); }` }), yes = cover(1), no = cover(0);
  function survey() {
    const back = scene.background, fog = scene.fog, was = []; scene.background = null; scene.fog = null;
    scene.traverse(o => { if (o.isMesh) { was.push([o, o.material, o.visible]); if (o === mesh || o.material.transparent) o.visible = false; else o.material = o.material.userData.lawn ? yes : no; } });
    const c = gl.getClearColor(new THREE.Color()), a = gl.getClearAlpha(), tone = gl.toneMapping; gl.toneMapping = THREE.NoToneMapping; gl.setClearColor(0, 0); gl.setRenderTarget(map); gl.clear(); gl.render(scene, top); gl.setRenderTarget(null); gl.setClearColor(c, a); gl.toneMapping = tone;
    for (const [o, m, v] of was) { o.material = m; o.visible = v; } scene.background = back; scene.fog = fog;
  }
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, B = 7, p = [], n = [], s = [];
  for (let i = 0; i < B; i++) { // seven thin blades to a tuft
    const a = i * 2.4, r = .03 + .19 * Math.sqrt(i / B), x = Math.cos(a) * r, z = Math.sin(a) * r, b = rnd() * 6.3, k = .016 + rnd() * .012, h = .6 + rnd() * .4, lean = .35 + rnd() * .5, dx = Math.cos(b), dz = Math.sin(b), c = rnd() * 6.3;
    p.push(x - dx * k, 0, z - dz * k, x + dx * k, 0, z + dz * k, x + Math.cos(c) * lean * .22, h, z + Math.sin(c) * lean * .22); for (let j = 0; j < 3; j++) { n.push(Math.cos(c) * .25, 1, Math.sin(c) * .25); s.push(j === 2 ? 1 : 0, rnd()); }
  }
  const g = new THREE.InstancedBufferGeometry(), at = new Float32Array(count * 4); for (let i = 0; i < count; i++) at.set([rnd(), rnd(), rnd(), rnd()], i * 4);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('blade', new THREE.Float32BufferAttribute(s, 2)); g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 4)); g.instanceCount = count;
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), u = { lawn: { value: map.texture }, here: { value: new THREE.Vector2() } };
  m.onBeforeCompile = q => { Object.assign(q.uniforms, u);
    q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 at; attribute vec2 blade; uniform sampler2D lawn; uniform vec2 here; varying vec3 vTone;`)
      .replace('#include <begin_vertex>', `const float S = ${patch.toFixed(1)}; vec2 q = here + mod(at.xy * S - here, S) - S * .5; float t = at.z * 6.283, c = cos(t), z = sin(t); vec3 b = vec3(position.x * c - position.z * z, position.y, position.x * z + position.z * c);
      vec4 k = texture2D(lawn, vec2((q.x - ${x0.toFixed(1)}) / ${w.toFixed(1)}, 1. - (q.y - ${y0.toFixed(1)}) / ${d.toFixed(1)})); float away = length(q - here) / (S * .5), tall = k.g * (1. - smoothstep(.62, 1., away)) * (.13 + .12 * at.w);
      vec3 transformed = tall < .02 ? vec3(0., -99., 0.) : vec3(q.x + b.x, k.r - .02 + b.y * tall, q.y + b.z);
      vTone = mix(vec3(.075, .115, .032), vec3(.215, .285, .098), blade.x) * (.72 + .5 * at.w) * mix(vec3(1.), vec3(1.25, 1.08, .8), step(.86, blade.y));`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(normal.x * .6, 1., normal.z * .6));');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTone;').replace('#include <color_fragment>', 'diffuseColor.rgb = vTone;').replace('#include <lights_fragment_maps>', 'irradiance += vec3(.50, .56, .60) * PI;').replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; scene.add(mesh); mesh.visible = false;
  return { mesh, survey, follow(x, y, out) { mesh.visible = out; u.here.value.set(x, y); } };
}
