// How surfaces look: sheen, photo textures and the baked light.
// Light is worked out ahead of time (sky, sunlight bouncing around each room, lamps) and saved in light-map.webp for big surfaces
// and light-points.png for everything else. After any change to layout, house or furniture, bake it again; if the saved light no longer
// matches the house, the page notices and falls back to a simple estimate.
import * as THREE from 'three';
import { finishes } from './textures.js';

// rough 0 is a mirror, 1 is chalk. map and nor are picture files; bump is how deep the relief looks
export const LOOK = {
  plain: { rough: .93 }, trim: { rough: .36 }, satin: { rough: .5 }, gloss: { rough: .1 }, glaze: { rough: .22 }, screen: { rough: .16 }, iron: { rough: .42 },
  brass: { rough: .3, metal: 1 }, pantrysign: { rough: .34, metal: .35 }, chrome: { rough: .24, metal: 1 }, steel: { rough: .32, metal: .9 },
  wood: { rough: .5, map: 'wood.webp' }, fabric: { rough: .97, map: 'fabric.webp', nor: 'fabric-n.webp', bump: .9 }, boucle: { rough: 1, map: 'boucle.webp', nor: 'boucle-n.webp', bump: 1 }, leather: { rough: .44, map: 'leather.webp', nor: 'leather-n.webp', bump: .55 },
  redoak: { rough: .2, spec: 1.2, map: 'redoak.webp', nor: 'redoak-n.webp', bump: .35 }, vinyl: { rough: .45, map: 'vinyl.webp', nor: 'vinyl-n.webp', bump: .5 }, walnut: { rough: .42, map: 'walnut.webp' }, oakstain: { rough: .42, map: 'oakstain.webp' },
  iris: { rough: .7, map: 'iris.webp' }, marble: { rough: .1, spec: 1.3, map: 'marble.webp' }, tile: { rough: .16, map: 'tile.webp', nor: 'tile-n.webp', bump: .5 }, check: { rough: .3, nor: 'check-n.webp', bump: .6, map: 'check.webp' }, handtile: { rough: .16, map: 'handtile.webp', nor: 'handtile-n.webp', bump: .9 }, herring: { rough: .4, map: 'herring.webp', nor: 'herring-n.webp', bump: .6 }, subway: { rough: .12, nor: 'subway-n.webp', bump: .6 },
  soapstone: { rough: .42, map: 'soapstone.webp' }, blackbrick: { rough: .8, map: 'blackbrick.webp', nor: 'firebrick-n.webp', bump: 1.2 },
  slate: { rough: .55, map: 'slate.webp', nor: 'slate-n.webp', bump: .8 }, gravel: { rough: .9, map: 'gravel.webp', nor: 'gravel-n.webp', bump: 1.5 }, stone: { rough: .8, map: 'stone.webp', nor: 'stone-n.webp', bump: 1 }, paver: { rough: .85, map: 'paver.webp', nor: 'paver-n.webp', bump: 1 }, darkstone: { rough: .7, map: 'darkstone.webp', nor: 'darkstone-n.webp', bump: 1.2 }, brick: { rough: .9, map: 'brick.webp', nor: 'brick-n.webp', bump: 1.1 },
  concrete: { rough: .9, map: 'concrete.webp', nor: 'concrete-n.webp', bump: .6 }, paintfloor: { rough: .5 }, asphalt: { rough: .95, map: 'asphalt.webp', nor: 'asphalt-n.webp', bump: .8 }, grass: { rough: 1, map: 'grass.webp', nor: 'grass-n.webp', bump: .9, spec: .15 },
  siding: { rough: .62, map: 'siding.webp', nor: 'siding-n.webp', bump: 1.3 }, roof: { rough: .95, map: 'roof.webp', nor: 'roof-n.webp', bump: 1 }, cord: { rough: .92 }, wicker: { rough: .75, map: 'wicker.webp', nor: 'wicker-n.webp', bump: 1.2 }, bark: { rough: 1, map: 'bark.webp', nor: 'bark-n.webp', bump: 1.2, spec: .2 },
  cabwood: { rough: .42, map: 'oakstain.webp', nor: 'cab-n.webp', bump: 2.4 }, cab: { rough: .5, nor: 'cab-n.webp', bump: 1 }, door: { rough: .36, nor: 'door-n.webp', bump: 1 }, louver: { rough: .4 }, car: { rough: .5 }, panel: { rough: .8 }, wallpaper: { rough: .9 }, floral: { rough: 1, nor: 'fabric-n.webp', bump: .8, norRepeat: 1 },
};
for (const k of ['leafgreen', 'leafmaple', 'leaffall', 'leafred', 'leafbox', 'leafshrub', 'leafpine', 'leafcedar', 'leafbloom', 'leafmop', 'leafpot', 'leafcherry', 'leafrose']) { finishes[k] = { size: 1, leaf: 1 }; LOOK[k] = { rough: .75, spec: .35, map: k + '.webp', leaf: 1 }; }
for (const [k, s] of [['wood', [1.6, 3.2]], ['fabric', [.9, .9]], ['boucle', [1.1, 1.1]], ['leather', [1.3, 1.3]], ['bark', [2.4, 2.4]], ['satin', 1], ['gloss', 1], ['glaze', 1], ['screen', 1], ['iron', 1], ['brass', 1], ['chrome', 1]]) finishes[k] ??= { size: s };

// plain painted pieces whose color says what they are made of
const BY = { brass: '#b8995a #a98545 #b08d4a #b59a5f #c9ab6a #b9a26a', chrome: '#c9ced1 #c8ccce #c3c7c9 #8a8e91 #b9bdc0 #b4b8ba #a9adb0 #a9adae #8f9498', iron: '#2c2d30 #232527 #2b2d30 #3a3d40 #26282a #25272a #33373a #1f2022 #26282b #35383c #3d4045', screen: '#17191c #22262b #1f2124 #2b2f34',
  gloss: '#fbfbf9 #fdfdfb #fcfcfa #dfe4e5', wood: '#a87647 #6d4a31 #9a6a3e #b98a5c #b98855 #8f6842 #c49a68 #8a5636 #6e4129 #8a6242 #a98260 #96704f #7d5a40', satin: '#6d7e89 #a9bfc5' }, COLOR = {};
for (const k in BY) for (const c of BY[k].split(' ')) COLOR[c] = k;
export const guess = c => typeof c === 'string' ? COLOR[c.toLowerCase()] : c && c.isColor ? undefined : undefined;

const load = new THREE.TextureLoader(), waits = [], pics = {};
const pic = (file, srgb) => pics[file] ??= (() => { const t = new THREE.Texture(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; waits.push(new Promise(done => load.load('./tex/' + file, q => { t.image = q.image; t.needsUpdate = true; done(1); }, undefined, () => { console.warn('missing picture', file); done(0); }))); return t; })();
const cache = {}; export const tex = k => LOOK[k]?.map ? pic(LOOK[k].map, 1) : cache[k] ??= finishes[k].t();
export const ready = () => Promise.all(waits);

export const shared = { light: { value: null }, dim: { value: 1 }, roomLo: { value: new THREE.Vector3(1, 1, 1) }, roomHi: { value: new THREE.Vector3() }, roomEye: { value: new THREE.Vector3() } }; // room: the one you are in, so its floor and counters mirror it from the right angle
{ const w = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); w.needsUpdate = true; shared.light.value = w; }
// one material for everything solid: sunlight and reflections live, all other light from the bake
export function surface(mat, opts = {}) {
  const k = LOOK[mat] || { rough: .8 }, has = k.map || finishes[mat]?.t, m = new THREE.MeshStandardMaterial({ roughness: k.rough, metalness: k.metal || 0, map: has ? tex(mat) : null, normalMap: k.nor ? pic(k.nor) : null, shadowSide: THREE.DoubleSide, envMapIntensity: k.spec ?? 1, ...opts });
  if (k.nor) m.normalScale.set(k.bump, k.bump); if (k.leaf) { m.alphaTest = .45; m.side = THREE.DoubleSide; m.alphaToCoverage = true; }
  m.onBeforeCompile = s => { s.uniforms.lightPic = shared.light; s.uniforms.dim = shared.dim; for (const q of ['roomLo', 'roomHi', 'roomEye']) s.uniforms[q] = shared[q];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 baked; attribute vec2 lightAt; centroid varying vec4 vBaked; centroid varying vec2 vLightAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBaked = baked; vLightAt = lightAt;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D lightPic; uniform float dim; uniform vec3 roomLo, roomHi, roomEye; centroid varying vec4 vBaked; centroid varying vec2 vLightAt;')
      .replace('#include <lights_fragment_maps>', `vec3 bk = vBaked.rgb * texture2D(lightPic, vLightAt).rgb; bk = bk * bk * 2.25;
        #ifdef USE_NORMALMAP
        bk *= clamp(1. + 1.1 * dot(normal - nonPerturbedNormal, normalize((viewMatrix * vec4(-.45, .7, .35, 0.)).xyz)), .45, 1.7);
        #endif
        irradiance += bk * PI * dim;
        #if defined(USE_ENVMAP)
        { vec3 at = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz, ray = reflect(-geometryViewDir, geometryNormal); ray = inverseTransformDirection(normalize(mix(ray, geometryNormal, material.roughness * material.roughness)), viewMatrix);
          if (all(greaterThan(at, roomLo - .35)) && all(lessThan(at, roomHi + .35))) { vec3 p = clamp(at, roomLo + .01, roomHi - .01), k = ray + (1. - step(1e-4, abs(ray))) * 1e-4, a = max((roomLo - p) / k, (roomHi - p) / k); ray = normalize(p + ray * min(a.x, min(a.y, a.z)) - roomEye); }
          radiance += textureCubeUV(envMap, envMapRotation * ray, material.roughness).rgb * envMapIntensity * clamp(dot(bk, vec3(.55)), .2, 1.3); }
        #endif`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = dot(gl_FragColor.rgb, vec3(1.)) < 1e4 ? clamp(gl_FragColor.rgb, 0., 24.) : vec3(0.); // one bad dot would spoil a whole room\'s reflections')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vBaked.a * 6.;');
    if (k.leaf) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  m.customProgramCacheKey = () => (k.leaf ? 'leaf' : 'solid'); return m;
}

// ---- where each big surface sits in the light picture: tallest first, in rows ----
export const SIZE = 2048;
export function pack(charts) {
  const order = charts.map((c, i) => i).sort((a, b) => charts[b].lw * charts[b].k - charts[a].lw * charts[a].k || charts[b].lu * charts[b].k - charts[a].lu * charts[a].k || a - b);
  for (let d = 6.5; d > 1; d *= .96) { let x = 8, y = 1, row = 7, ok = true; for (const i of order) { const c = charts[i], w = Math.min(500, Math.max(3, Math.round(c.lu * d * c.k))) + 2, h = Math.min(500, Math.max(3, Math.round(c.lw * d * c.k))) + 2; if (x + w > SIZE) { x = 0; y += row; row = 0; } if (h > row) row = h; if (y + row > SIZE) { ok = false; break; } c.x = x; c.y = y; c.w = w; c.h = h; x += w; } if (ok) return d; }
  throw new Error('light picture is full');
}
export async function savedLight(points, stamp) { // colors for every point, or null if the bake is for another version of the house
  try {
    const [a, b] = await Promise.all(['light-points.png', 'light-map.webp'].map(f => new Promise((ok, no) => load.load('./tex/' + f, ok, undefined, no)))), c = document.createElement('canvas'), w = c.width = a.image.width, h = c.height = a.image.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(a.image, 0, 0); const d = g.getImageData(0, 0, w, h).data;
    if (d[0] + d[1] * 256 + d[2] * 65536 !== points % 16777216 || d[4] + d[5] * 256 + d[6] * 65536 !== stamp) { console.warn('saved light is for another version of the house'); return null; }
    b.flipY = false; b.generateMipmaps = false; b.minFilter = b.magFilter = THREE.LinearFilter; b.needsUpdate = true; shared.light.value = b; return d.subarray(8);
  } catch (e) { console.warn('no saved light', e); return null; }
}
