// Pelukis 3D 8-bit: dunia kiub, hantu piksel yang ditebalkan, resolusi rendah, palet terhad dengan dither.
// Semua warna dikira terus dalam ruang sRGB supaya sama dengan palet.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;

const PALET = ['#0b0718','#17102e','#241a4a','#372a6b','#52429b','#7d6bd0','#b39df0','#e4dcff','#0c1a30','#12304a','#1c4f6e','#2a7fa0','#5cc8ff','#b5f0ff','#0f2a26','#184238','#23634c','#35875a','#5fae5c','#98cf6a','#dbf08a','#2a1512','#47251c','#6d3d28','#96603a','#c48a50','#e6b878','#f9e2b0','#3a0a1c','#701028','#a81c34','#dc3a48','#f2874b','#f0c090','#8a3410','#d85a18','#ff9030','#ffc53d','#fff08a','#3b3848','#66627a','#9b98ac','#cfcbd8','#ffffff','#86b585','#5f8a68','#9fd6d8'];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const PAL = PALET.map(rgb);
const dekat = (r, g, b) => { let k = 0, m = 9; PAL.forEach((p, i) => { const d = (p[0] - r) ** 2 * .9 + (p[1] - g) ** 2 * 1.2 + (p[2] - b) ** 2 * .8; if (d < m) { m = d; k = i; } }); return k; };
const rawak = (a, b) => a + Math.random() * (b - a);
const benih = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
const kanvas = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return [k, k.getContext('2d', { willReadFrequently: true })]; };

// ---------- lukisan vektor -> grid piksel ----------
// Setiap piksel mengambil warna paling banyak dalam petaknya, jadi tepi kekal tajam.
function grid(lukis, w, h, sel) {
  const [k, c] = kanvas(w * sel, h * sel); lukis(c); const d = c.getImageData(0, 0, w * sel, h * sel).data, g = new Int16Array(w * h).fill(-1), jumpa = new Map();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const undi = {}; let n = 0; for (let j = 0; j < sel; j++) for (let i = 0; i < sel; i++) { const o = ((y * sel + j) * w * sel + x * sel + i) * 4; if (d[o + 3] < 140) continue; n++; const q = (d[o] >> 2) << 12 | (d[o + 1] >> 2) << 6 | d[o + 2] >> 2; undi[q] = (undi[q] || 0) + 1; }
    if (n < sel * sel * .45) continue; let b = 0, m = 0; for (const q in undi) if (undi[q] > m) { m = undi[q]; b = +q; }
    if (!jumpa.has(b)) jumpa.set(b, dekat((b >> 12) / 63, (b >> 6 & 63) / 63, (b & 63) / 63)); g[y * w + x] = jumpa.get(b);
  }
  return { g, w, h };
}
const SEL = 4, _g = {}, _k = {};
// Warna belakang kepala, supaya muka tak nampak dari belakang. Nombor kedua: berapa jauh rambut turun ke badan.
const BLKG = { puaka: ['#6b4b37'], harimau: ['#f79a45'], penanggal: ['#251331'], langsuir: ['#1b1530', 62], raya: ['#2b1e45'], air: ['#0d2036', 44], nenek: ['#e6e1ea', 30], pontianak: ['#120d20', 74], galah: ['#2c3a2c'], bajang: ['#463a69'], pelesit: ['#74bd6a'], jerangkung: ['#efe7cf'], pocong: ['#f4eddc'], minyak: ['#17142a'], toyol: ['#98c795'], jembalang: ['#865440'], mambang: ['#ff9030'], polong: ['#a81c34'], bangkit: ['#5f8a68'], bolaapi: ['#d85a18'], lumpur: ['#47251c'], orangorang: ['#ffc53d'], pocongtua: ['#c48a50'], bajangsenja: ['#a81c34'], minyakapi: ['#3a0a1c'], toyolraja: ['#b39df0'], busut: ['#5f8a68'], panglima: ['#66627a'], pelesitjelma: ['#5cc8ff'] };
function belakang(id) {
  const { g, w, h } = gridHantu(id), kl = id.endsWith('*'), [b, k] = id.replace('*', '').split('+'), B = HANTU[b].kpl, [f, turun = 0] = BLKG[k || b], q0 = dekat(...rgb(f)), q = kl ? KILAU[q0] : q0, o = g.slice(), cx = (104 + B[0]) / SEL, cy = (192 + B[1]) / SEL, r = B[2] / SEL;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y * w + x] >= 0 && ((Math.hypot((x - cx) / .74, (y - cy) / .72) < r) || (Math.abs(x - cx) < r * .52 && y > cy && y < cy + r * .5 + turun / SEL))) o[y * w + x] = q;
  return o;
}
// Tanda * di hujung id: hantu berkilau, warnanya diputar
const KILAU = PAL.map(([r, g, b]) => { const m = Math.max(r, g, b), n = Math.min(r, g, b); return m - n < .14 ? dekat(Math.min(1, r * 1.05 + .06), g * .92, Math.max(0, b * .62)) : dekat(g, b, r); });
const gridHantu = id => id.endsWith('*') ? _g[id] ||= (q => ({ ...q, g: q.g.map(v => v < 0 ? v : KILAU[v]) }))(gridHantu(id.slice(0, -1))) : _g[id] ||= grid(c => { c.translate(104, 192); const [b, h] = id.split('+'); lukisHantu(c, id, 0, 0, h && HANTU[b].kpl[2] / HANTU[h].kpl[2] > 1.4 ? .88 : 1, .9); }, 52, 50, SEL);
// Gambar 2D untuk menu, dengan garis luar gelap
export function gambar(id, siluet) {
  const n = id + (siluet ? '#' : ''); if (_k[n]) return _k[n]; const { g, w, h } = gridHantu(id), [k, c] = kanvas(w, h), ada = (x, y) => x >= 0 && y >= 0 && x < w && y < h && g[y * w + x] >= 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (ada(x, y)) c.fillStyle = siluet ? '#0b0718' : PALET[g[y * w + x]]; else if (ada(x - 1, y) || ada(x + 1, y) || ada(x, y - 1) || ada(x, y + 1)) c.fillStyle = siluet ? '#52429b' : '#0b0718'; else continue; c.fillRect(x, y, 1, 1); }
  return _k[n] = k;
}

// ---------- geometri ----------
class Binaan {
  constructor() { this.p = []; this.n = []; this.w = []; this.e = []; this.u = []; this.c = []; }
  quad(a, b, c, d, n, w, e, uv, ctr) { for (const [i, v] of [[0, a], [1, b], [2, c], [0, a], [2, c], [3, d]]) { this.p.push(...v); this.n.push(...n); this.w.push(...(Array.isArray(w[0]) ? w[i] : w)); this.e.push(e); this.u.push(...uv[i]); if (ctr) this.c.push(...ctr); } }
  // kotak: (x,z) tengah, y dasar; r putaran keliling Y; cd condong keliling Z
  kotak(x, y, z, w, h, d, warna, pijar = 0, r = 0, cd = 0) {
    const f = typeof warna === 'string' ? rgb(warna) : warna, C = Math.cos(r), S = Math.sin(r), c2 = Math.cos(cd), s2 = Math.sin(cd), X = w / 2, Z = d / 2;
    const t = (a, b, q) => { const a1 = a * c2 - b * s2, b1 = a * s2 + b * c2; return [x + a1 * C + q * S, y + b1, z - a1 * S + q * C]; }, nn = (a, b, q) => { const a1 = a * c2 - b * s2, b1 = a * s2 + b * c2; return [a1 * C + q * S, b1, -a1 * S + q * C]; };
    const g = pijar || y > .5 ? f : f.map(v => v * .72), sisi = (a, b, c, e, n, uw, lap) => this.quad(t(...a), t(...b), t(...c), t(...e), nn(...n), lap ? [f, f, f, f] : [g, g, f, f], pijar, [[0, 0], [uw, 0], [uw, lap || h], [0, lap || h]]);
    sisi([-X, 0, Z], [X, 0, Z], [X, h, Z], [-X, h, Z], [0, 0, 1], w); sisi([X, 0, -Z], [-X, 0, -Z], [-X, h, -Z], [X, h, -Z], [0, 0, -1], w); sisi([X, 0, Z], [X, 0, -Z], [X, h, -Z], [X, h, Z], [1, 0, 0], d); sisi([-X, 0, -Z], [-X, 0, Z], [-X, h, Z], [-X, h, -Z], [-1, 0, 0], d); sisi([-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z], [0, 1, 0], w, d);
  }
  siap() { const g = new THREE.BufferGeometry(), s = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); s('position', this.p, 3); s('normal', this.n, 3); s('warna', this.w, 3); s('pijar', this.e, 1); s('uv', this.u, 2); if (this.c.length) s('ctr', this.c, 3); g.computeBoundingSphere(); return g; }
}
// Tebalkan grid jadi kiub: makin jauh dari tepi, makin tebal. Belakang guna warna tepi baris supaya muka tak nampak dari belakang.
function voksel({ g, w, h }, u, tebal = [1, 2, 3, 4, 4.6, 5], gb = g) {
  const jarak = new Int16Array(w * h), ada = (x, y) => x >= 0 && y >= 0 && x < w && y < h && g[y * w + x] >= 0; let dasar = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ada(x, y)) { dasar = Math.max(dasar, y); let r = 1; while (r < 7 && ada(x - r, y) && ada(x + r, y) && ada(x, y - r) && ada(x, y + r)) r++; jarak[y * w + x] = r; }
  const T = (x, y) => ada(x, y) ? tebal[Math.min(jarak[y * w + x], tebal.length) - 1] * u : 0, b = new Binaan(), O = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (let y = 0; y < h; y++) { const isi = []; for (let x = 0; x < w; x++) if (ada(x, y)) isi.push(x); if (!isi.length) continue;
    for (const x of isi) { const f = PAL[g[y * w + x]], bl = PAL[gb[y * w + x]];
      const x0 = (x - w / 2) * u, x1 = x0 + u, y0 = (dasar - y) * u, y1 = y0 + u, z = T(x, y), c = [x0 + u / 2, y0 + u / 2, 0], pj = 0;
      b.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], f, pj, O, c); b.quad([x1, y0, -z], [x0, y0, -z], [x0, y1, -z], [x1, y1, -z], [0, 0, -1], bl, pj, O, c);
      for (const [dx, dy, n] of [[1, 0, [1, 0, 0]], [-1, 0, [-1, 0, 0]], [0, -1, [0, 1, 0]], [0, 1, [0, -1, 0]]]) { const t = T(x + dx, y + dy); if (t >= z) continue;
        for (const [za, zb, q] of t > 0 ? [[t, z, f], [-z, -t, bl]] : [[0, z, f], [-z, 0, bl]]) { if (dx === 1) b.quad([x1, y0, zb], [x1, y0, za], [x1, y1, za], [x1, y1, zb], n, q, pj, O, c); else if (dx === -1) b.quad([x0, y0, za], [x0, y0, zb], [x0, y1, zb], [x0, y1, za], n, q, pj, O, c); else if (dy === -1) b.quad([x0, y1, zb], [x1, y1, zb], [x1, y1, za], [x0, y1, za], n, q, pj, O, c); else b.quad([x0, y0, za], [x1, y0, za], [x1, y0, zb], [x0, y0, zb], n, q, pj, O, c); } } } }
  return b.siap();
}
const U = 1 / 22, _v = {}; const geoHantu = id => _v[id] ||= voksel(gridHantu(id), U, undefined, belakang(id));

// ---------- bahan: satu shader untuk semua ----------
const VS = `attribute vec3 warna;attribute float pijar;
#ifdef VOKSEL
attribute vec3 ctr;uniform float pecah;
#endif
uniform float masa;varying vec3 vW,vN,vD;varying float vP;varying vec2 vU;
void main(){vec3 p=position;vU=uv;vW=warna;vP=pijar;
#ifdef VOKSEL
if(pecah>0.){vec3 r=fract(sin(ctr*vec3(91.7,47.3,13.1)+ctr.yzx*vec3(37.1,71.9,5.3))*437.5)-.5;p=ctr+(p-ctr)*(1.-pecah*.55)+(r*vec3(3.4,2.6,3.4)+vec3(0.,1.2,0.))*pecah*pecah;}
#endif
vec4 w=vec4(p,1.);vN=normal;
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#ifdef USE_INSTANCING_COLOR
vW*=instanceColor;
#endif
#endif
#ifdef RUMPUT
w.x+=uv.y*floor(sin(masa*2.+w.x*1.7+w.z)*2.+.5)*.045;
#endif
w=modelMatrix*w;vN=normalize(mat3(modelMatrix)*vN);vD=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS = `precision highp float;uniform sampler2D peta,suluh;uniform vec4 saiz;uniform vec3 fokus,kabut,ambien,bulan;uniform vec2 jarak;uniform float masa,kilat,adaPeta,terang,lantera,tembus,gelap;varying vec3 vW,vN,vD;varying float vP;varying vec2 vU;
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
void main(){vec4 t=vec4(1.);if(adaPeta>.5){t=texture2D(peta,vU);if(t.a<.5)discard;}
if(tembus>.5&&vD.y>.45){vec3 q=normalize(fokus+vec3(0.,.6,0.)-cameraPosition),r=vD-cameraPosition;float a=dot(r,q);if(a<distance(fokus,cameraPosition)-.9&&length(r-q*a)<1.25&&b4(gl_FragCoord.xy)<.72)discard;}
vec3 al=vW*t.rgb,n=normalize(vN);vec3 s=texture2D(suluh,(vD.xz-saiz.xy)/saiz.zw).rgb*(.93+.07*sin(floor(masa*9.)*2.4+vD.x))*exp(-max(vD.y-.6,0.)*.34)*(.72+.28*n.y+.2*n.z);
float df=distance(vD.xz,fokus.xz);vec3 l=ambien*(.72+.28*n.y+.16*n.z)+bulan*max(dot(n,vec3(-.35,.62,.7)),0.)+s*1.25+vec3(1.,.82,.52)*lantera*pow(max(0.,1.-df/4.6),1.5)+terang;
vec3 c=al*min(l,vec3(1.22));c=mix(c,al,vP);c=mix(c,kabut,smoothstep(jarak.x,jarak.y,df)*(1.-vP*.45));c*=1.-gelap*(1.-vP*.5);c=mix(c,vec3(1.,.97,.9),kilat);gl_FragColor=vec4(c,1.);}`;
const putih = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); putih.needsUpdate = true;
const piksel = (k, ulang) => { const t = new THREE.CanvasTexture(k); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace; if (ulang) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
function bahan(D, { peta, def = {}, terang = 0, sisi, tembus = 0 } = {}) {
  return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, defines: def, side: sisi ? THREE.DoubleSide : THREE.FrontSide, uniforms: { ...D, peta: { value: peta || putih }, adaPeta: { value: peta ? 1 : 0 }, kilat: { value: 0 }, pecah: { value: 0 }, terang: { value: terang }, tembus: { value: tembus } } });
}
function petaCahaya(lampu, x0, z0, w, h) {
  const q = 4, W = w * q, H = h * q, d = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x0 + (x + .5) / q, Z = z0 + (y + .5) / q, s = [0, 0, 0]; for (const [lx, lz, r, f] of lampu) { const a = 1 - Math.hypot(X - lx, Z - lz) / (r * 1.25); if (a > 0) for (let i = 0; i < 3; i++) s[i] += f[i] * a * a * 1.15; } const o = (y * W + x) * 4; for (let i = 0; i < 3; i++) d[o + i] = Math.min(255, s[i] * 255); d[o + 3] = 255; }
  const t = new THREE.DataTexture(d, W, H); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
const alam = (cahaya, saiz, o) => ({ masa: { value: 0 }, suluh: { value: cahaya }, saiz: { value: new THREE.Vector4(...saiz) }, fokus: { value: new THREE.Vector3() }, kabut: { value: new THREE.Vector3(...rgb(o.kabut)) }, ambien: { value: new THREE.Vector3(...o.ambien) }, bulan: { value: new THREE.Vector3(...o.bulan) }, jarak: { value: new THREE.Vector2(...o.jarak) }, lantera: { value: o.lantera }, gelap: { value: 0 } });

// ---------- tekstur ----------
function butir() { const [k, c] = kanvas(16, 16), r = benih(5); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = y % 8 === 7 ? 190 : 225 + r() * 30 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, y, 1, 1); } return piksel(k, true); }
function teksTanah() {
  const q = 16, LW = LEBAR * q, [k, c] = kanvas(LW, TINGGI * q), img = c.createImageData(LW, TINGGI * q), px = new Uint32Array(img.data.buffer), r = benih(9), W32 = {}, w32 = h => W32[h] ??= (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0, isi1 = (x, y, w, h, f) => { const v = w32(f); for (let b = 0; b < h; b++) px.fill(v, (y + b) * LW + x, (y + b) * LW + x + w); };
  const RUM = { sel: ['#35875a', '#23634c', '#5fae5c'], kub: ['#3b5a5a', '#184238', '#5f8a68'], hut: ['#23634c', '#184238', '#35875a'], swh: ['#6d8a3a', '#47602a', '#98cf6a'], dlm: ['#3b3848', '#241a4a', '#5f8a68'] };
  px.fill(w32('#0f2a26'));
  for (let y = 0; y < TINGGI; y++) for (let x = 0; x < LEBAR; x++) {
    const j = peta[y][x], wl = wilayah(x, y); if (j === '#' && wl !== 'kampung' && !benda.some(b => x >= b.x && x < b.x + b.w && y <= b.y && y > b.y - b.h)) continue;
    const w = wl === 'sawah' ? RUM.swh : wl === 'kdalam' ? RUM.dlm : y < 15 ? x > 22 ? RUM.hut : RUM.kub : RUM.sel, papan = j === '=' || j === 'f' || wl === 'rumah', jl = j === '-' || papan, pal = papan ? ['#96603a', '#6d3d28', '#c48a50'] : jl ? wl === 'kdalam' ? ['#66627a', '#3b3848', '#9b98ac'] : ['#c48a50', '#96603a', '#e6b878'] : w;
    for (let b = 0; b < q; b++) for (let a = 0; a < q; a++) { let f = pal[0]; const v = r(); if (papan) f = b % 5 === 4 ? '#47251c' : v < .1 ? pal[2] : pal[0]; else if (v < .09) f = pal[1]; else if (v > .95) f = pal[2];
      if (jl && !papan) { const te = (dx, dy) => !'-='.includes(J(x + dx, y + dy)), g = 1 + (r() * 2 | 0); if ((te(-1, 0) && a < g) || (te(1, 0) && a >= q - g) || (te(0, -1) && b < g) || (te(0, 1) && b >= q - g)) f = w[0]; }
      px[(y * q + b) * LW + x * q + a] = w32(f); }
    if (!jl && r() < .5) for (let i = 0; i < 2; i++) { const a = x * q + 2 + (r() * 11 | 0), b = y * q + 3 + (r() * 10 | 0); isi1(a, b, 1, 2, w[2]); isi1(a + 2, b - 1, 1, 3, w[2]); if (j === '.' && r() < .18) isi1(a - 1, b - 3, 2, 2, ['#dc3a48', '#fff08a', '#e4dcff'][r() * 3 | 0]); }
  }
  c.putImageData(img, 0, 0); return piksel(k);
}
function teksAir() { const [k, c] = kanvas(32, 32), r = benih(3); c.fillStyle = '#1c4f6e'; c.fillRect(0, 0, 32, 32); for (let i = 0; i < 26; i++) { c.fillStyle = ['#2a7fa0', '#12304a', '#5cc8ff'][i % 7 === 0 ? 2 : i % 2]; c.fillRect(r() * 28 | 0, r() * 32 | 0, 3 + r() * 6 | 0, 1); } return piksel(k, true); }
function teksRumput() { const [k, c] = kanvas(16, 16), r = benih(21); for (let i = 0; i < 9; i++) { const x = 1 + i * 1.7 | 0, h = 8 + r() * 8 | 0, d = r() < .5 ? -1 : 1; for (let y = 0; y < h; y++) { c.fillStyle = y > h * .6 ? '#ffffff' : y > h * .25 ? '#c4c4c4' : '#8a8a8a'; c.fillRect(x + (y > h * .7 ? d : 0), 15 - y, 1, 1); } } return piksel(k); }
function teksBulan() {
  const n = 72, [k, c] = kanvas(n, n), r = n / 2 - 1; c.translate(n / 2, n / 2); bulat(c, '#a81c34', 0, 0, r); bulat(c, '#dc3a48', -r * .14, -r * .14, r * .86); c.save(); c.scale(r / 100, r / 100);
  for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * 1.2566); isi(c, '#701028', 'M0,-8C-34,-24-40,-58-20,-72C-10,-78-4,-70 0,-74C4,-70 10,-78 20,-72C40,-58 34,-24 0,-8Z'); garis(c, '#a81c34', 4, 'M0,-16L0,-60'); c.restore(); } bulat(c, '#ffc53d', 0, 0, 11); c.restore();
  const d = c.getImageData(0, 0, n, n); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 127 ? 255 : 0; c.putImageData(d, 0, 0); return piksel(k);
}

// ---------- benda dunia ----------
const LAMPU3 = f => rgb(f).map((v, i) => v * [1, .82, .75][i]);
const BENDA3 = {
  rumah(b, x, z, o) {
    for (const a of [-1.6, -.55, .55, 1.6]) for (const c of [-.75, .75]) b.kotak(x + a, 0, z + c, .16, .62, .16, '#47251c');
    b.kotak(x, .6, z, 3.7, .12, 1.95, '#6d3d28'); b.kotak(x, .72, z, 3.5, 1.15, 1.7, o.warna); const f = z + .86;
    b.kotak(x, .72, f, .66, 1.02, .06, '#47251c'); b.kotak(x, .78, f + .02, .5, .9, .06, '#ffc53d', 1); b.kotak(x, .78, f + .04, .06, .9, .06, '#96603a');
    for (const a of [-1.1, 1.1]) { b.kotak(x + a, 1.02, f, .74, .64, .06, '#f9e2b0'); b.kotak(x + a, 1.08, f + .02, .58, .5, .06, '#fff08a', 1); b.kotak(x + a, 1.08, f + .04, .07, .5, .06, '#f9e2b0'); b.kotak(x + a, 1.3, f + .04, .58, .06, .06, '#f9e2b0'); }
    for (let i = 0; i < 4; i++) b.kotak(x, .46 - i * .15, z + 1.05 + i * .15, .8, .1, .17, '#96603a');
    const g = rgb(o.bumbung); for (let i = 0; i < 7; i++) b.kotak(x, 1.84 + i * .17, z, 4.2 - i * .3, .18, 2.55 - i * .36, g.map(v => v * (i % 2 ? .86 : 1))); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.kotak(x + s * (1.15 + i * .13), 2.98 + i * .14, z, .14, .22, .14, '#f9e2b0'); b.kotak(x, 3, z, 2.3, .1, .16, '#f9e2b0');
  },
  kedai(b, x, z) {
    for (const a of [-1.35, 1.35]) for (const c of [-.7, .7]) b.kotak(x + a, 0, z + c, .14, 2, .14, '#47251c'); b.kotak(x, 0, z - .72, 2.7, 1.9, .1, '#6d3d28'); b.kotak(x, .9, z - .64, 2.5, .95, .06, '#ffc53d', .85); b.kotak(x, 0, z + .5, 2.8, .82, .5, '#96603a'); b.kotak(x, .82, z + .5, 3, .1, .62, '#e6b878'); b.kotak(x, 1.3, z - .55, 2.5, .07, .24, '#47251c');
    ['#dc3a48', '#5cc8ff', '#ffc53d', '#b39df0', '#5fae5c', '#ff7468', '#9fd6d8'].forEach((w, i) => { b.kotak(x - 1.05 + i * .35, 1.37, z - .55, .2, .28, .18, w, .5); if (i % 2) b.kotak(x - 1.05 + i * .35, .92, z + .45, .2, .26, .2, w, .3); });
    for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) b.kotak(x - 1.4 + i * .4, 2.25 - k * .13, z - .55 + k * .42, .4, .13, .44, i % 2 ? '#f9e2b0' : '#dc3a48'); b.kotak(x, .2, z + .77, 1.5, .4, .05, '#12304a'); for (let i = 0; i < 5; i++) b.kotak(x - .5 + i * .25, .32, z + .8, .14, .16, .03, '#fff08a', 1);
  },
  ara(b, x, z) {
    const r = benih(4); for (let i = 0; i < 9; i++) { const l = 1.9 - i * .13; b.kotak(x + Math.sin(i) * .08, i * .55, z - .4, l * 1.5, .57, l, i % 2 ? '#47251c' : '#6d3d28', 0, i * .12); } for (let i = 0; i < 9; i++) { const a = -.4 + i * .5; b.kotak(x + Math.cos(a) * 1.7, 0, z - .3 + Math.sin(a) * 1.1, .5, .34 + (i % 3) * .16, 1.3, '#47251c', 0, a + 1.57); }
    b.kotak(x, 0, z + .66, .95, 1.6, .1, '#0b0718'); for (const s of [-.2, .2]) b.kotak(x + s, 1, z + .7, .14, .12, .08, '#dc3a48', 1);
    for (let i = 0; i < 46; i++) { const a = r() * 6.28, q = r() * 3.1, s = .9 + r() * .9; b.kotak(x + Math.cos(a) * q, 4.3 + r() * 1.9 - q * .25, z - .5 + Math.sin(a) * q * .7, s, s * .6, s, ['#184238', '#23634c', '#35875a'][r() * 3 | 0]); } for (let i = 0; i < 14; i++) b.kotak(x - 2.6 + r() * 5.2, 2.2 + r(), z - 1 + r() * 1.8, .06, 2.2, .06, '#23634c');
  },
  kuali(b, x, z) { for (const [a, c] of [[-.22, .1], [.05, .25], [.24, .05]]) b.kotak(x + a, 0, z + c, .16, .2, .16, '#ff9030', 1); b.kotak(x, .18, z, .62, .14, .62, '#241a4a'); for (const q of [0, .785]) { b.kotak(x, .3, z, .84, .34, .84, '#372a6b', 0, q); b.kotak(x, .62, z, .94, .1, .94, '#52429b', 0, q); b.kotak(x, .66, z, .74, .08, .74, '#b39df0', 1, q); } b.kotak(x - .15, .7, z + .1, .16, .1, .16, '#e4dcff', 1); },
  perigi(b, x, z) { for (const [a, c, w, d] of [[0, .36, .9, .16], [0, -.36, .9, .16], [.38, 0, .16, .6], [-.38, 0, .16, .6]]) b.kotak(x + a, 0, z + c, w, .55, d, '#9b98ac'); b.kotak(x, .3, z, .62, .04, .62, '#0c1a30'); for (const a of [-.4, .4]) b.kotak(x + a, .5, z, .1, .9, .1, '#6d3d28'); for (let i = 0; i < 3; i++) b.kotak(x, 1.38 + i * .12, z, 1.2 - i * .1, .13, .9 - i * .28, '#a81c34'); },
  tiang(b, x, z) { b.kotak(x, 0, z, .13, 1.25, .13, '#e6b878'); b.kotak(x, .4, z, .16, .06, .16, '#96603a'); b.kotak(x, .85, z, .16, .06, .16, '#96603a'); b.kotak(x, 1.2, z, .26, .2, .26, '#c48a50'); },
  nisan(b, x, z, o) { b.kotak(x, 0, z, .5, .1, .3, '#66627a'); b.kotak(x, .1, z, .36, .5 + o.s * .15, .16, '#9b98ac', 0, 0, (o.s - .5) * .25); b.kotak(x - .2, 0, z + .14, .2, .12, .14, '#35875a'); },
  pisang(b, x, z, o) { b.kotak(x, 0, z, .24, 1.35, .24, '#98cf6a'); for (let i = 0; i < 6; i++) { const a = i * 1.05 + o.s * 6; for (let k = 0; k < 4; k++) { const q = .2 + k * .3; b.kotak(x + Math.cos(a) * q, 1.35 + [.1, .3, .28, .02][k], z + Math.sin(a) * q, .34, .1, k === 3 ? .24 : .4, i % 2 ? '#35875a' : '#5fae5c', 0, -a); } } b.kotak(x + .2, .95, z + .2, .22, .34, .2, '#ffc53d', .25); },
  buluh(b, x, z, o) { [[-.26, .1, 3], [.05, -.2, 3.5], [.28, .16, 2.7], [-.06, .28, 2.3]].forEach(([a, c, h], i) => { for (let k = 0; k < h / .5; k++) b.kotak(x + a + Math.sin(i + o.s * 9) * k * .03, k * .5, z + c, .13, .47, .13, i % 2 ? '#5fae5c' : '#98cf6a'); for (let k = 0; k < 5; k++) { const t = k * 1.9 + i; b.kotak(x + a + Math.cos(t) * .3, h - .5 + k * .1, z + c + Math.sin(t) * .3, .5, .07, .16, k % 2 ? '#35875a' : '#5fae5c', 0, -t); } }); },
  kelapa(b, x, z, o) { const m = (o.s - .5) * .5; for (let i = 0; i < 9; i++) b.kotak(x + m * (i / 8) ** 2 * 2, i * .34, z, .25 - i * .008, .35, .25, i % 2 ? '#6d3d28' : '#96603a'); const X = x + m * 2; for (let i = 0; i < 8; i++) { const a = i * .785 + o.s; for (let k = 0; k < 5; k++) { const q = .18 + k * .3; b.kotak(X + Math.cos(a) * q, 3.05 + [.05, .22, .24, .08, -.22][k], z + Math.sin(a) * q, .34, .09, [.3, .36, .34, .28, .18][k], i % 2 ? '#35875a' : '#5fae5c', 0, -a); } } for (const [a, c] of [[.15, .12], [-.14, .1], [0, -.16]]) b.kotak(X + a, 2.88, z + c, .19, .19, .19, '#c48a50'); },
  pokok(b, x, z, o) { const r = benih(o.s * 1e6 | 0); b.kotak(x, 0, z, .3, .9, .3, '#47251c'); for (let i = 0; i < 8; i++) { const s = .65 + r() * .55; b.kotak(x + (r() - .5) * .8, .75 + i * .18, z + (r() - .5) * .7, s, s * .7, s, ['#184238', '#23634c', '#35875a'][Math.min(2, i / 3 | 0)]); } },
  pecah(b, x, z) { b.kotak(x, 0, z, .7, .1, .7, '#8a4a26'); b.kotak(x - .1, .08, z, .56, .3, .5, '#b8683a'); b.kotak(x + .28, .08, z + .12, .1, .5, .3, '#e0935a', 0, 0, -.3); b.kotak(x - .32, .1, z - .1, .1, .55, .4, '#c9763f', 0, 0, .2); for (const [a, c] of [[.45, .35], [-.4, .42], [.1, .5], [.5, -.2]]) b.kotak(x + a, 0, z + c, .18, .07, .14, '#e0935a', 0, a * 5); b.kotak(x, .12, z, .3, .3, .3, '#0b0718'); },
  papan(b, x, z) { for (const a of [-.36, .36]) b.kotak(x + a, 0, z, .1, 1.3, .1, '#6d3d28'); b.kotak(x, .5, z, .96, .66, .08, '#c48a50'); b.kotak(x, 1.2, z, 1.1, .1, .3, '#a81c34'); for (const [a, c, f] of [[-.24, .72, '#fff08a'], [.1, .62, '#ffffff'], [.28, .84, '#b5f0ff']]) b.kotak(x + a, c, z + .06, .2, .24, .03, f, .4); },
  gapura(b, x, z) { for (const a of [-.85, .85]) { b.kotak(x + a, 0, z, .36, 1.9, .36, '#66627a'); b.kotak(x + a, 1.9, z, .48, .16, .48, '#9b98ac'); b.kotak(x + a, 2.06, z, .2, .22, .2, '#5cc8ff', 1); } b.kotak(x, 1.75, z, 1.5, .22, .22, '#9b98ac'); for (let i = 0; i < 5; i++) b.kotak(x - .56 + i * .28, 0, z, .07, 1.6, .07, '#3b3848'); b.kotak(x, .7, z + .04, 1.3, .1, .06, '#3b3848'); },
  tembok(b, x, z, o) { b.kotak(x, 0, z, 1, .95 + o.s * .16, 1, '#66627a'); b.kotak(x - .2, .95, z + .1, .5, .2, .7, '#9b98ac'); if (o.s > .6) b.kotak(x + .2, .3, z + .5, .4, .2, .06, '#35875a'); },
  lentera(b, x, z) { b.kotak(x, 0, z, .34, .12, .34, '#3b3848'); b.kotak(x, .1, z, .14, .7, .14, '#66627a'); b.kotak(x, .8, z, .4, .08, .4, '#9b98ac'); for (const a of [-.16, .16]) for (const c of [-.16, .16]) b.kotak(x + a, .88, z + c, .05, .34, .05, '#3b3848'); b.kotak(x, 1.22, z, .46, .12, .46, '#9b98ac'); },
  limau(b, x, z) { b.kotak(x, 0, z, .2, .8, .2, '#6d3d28'); for (const [a, h, c, s] of [[0, .7, 0, 1], [.2, 1.1, .1, .8], [-.2, 1.2, -.1, .75], [0, 1.6, 0, .5]]) b.kotak(x + a, h, z + c, s, .5, s, '#35875a'); for (const [a, h, c] of [[.4, .9, .45], [-.35, 1, .5], [.1, 1.35, .5], [-.1, .8, .52]]) b.kotak(x + a, h, z + c, .17, .17, .17, '#dbf08a', .4); },
  busut(b, x, z) { for (let i = 0; i < 5; i++) b.kotak(x, i * .16, z, .95 - i * .17, .18, .85 - i * .15, i % 2 ? '#6d3d28' : '#96603a', 0, i * .3); b.kotak(x, .1, z + .4, .24, .24, .1, '#0b0718'); },
  dinding(b, x, z) { b.kotak(x, 0, z, 1, 1.7, 1, '#6d3d28'); b.kotak(x, 1.7, z, 1, .1, 1, '#96603a'); for (let i = 0; i < 4; i++) b.kotak(x, .2 + i * .4, z + .5, 1, .04, .03, '#47251c'); },
  peti(b, x, z) { b.kotak(x, 0, z, .8, .42, .55, '#8a3410'); b.kotak(x, .42, z, .84, .2, .59, '#a81c34'); for (const a of [-.3, .3]) b.kotak(x + a, 0, z + .28, .08, .62, .05, '#ffc53d'); b.kotak(x, .32, z + .3, .16, .18, .05, '#fff08a', .6); },
  tikar(b, x, z) { b.kotak(x + .1, 0, z, .95, .05, .9, '#e6b878'); for (let i = 0; i < 4; i++) b.kotak(x - .25 + i * .24, .05, z, .06, .01, .9, '#a81c34'); b.kotak(x, .05, z - .3, .5, .14, .24, '#ffffff'); },
  pantun(b, x, z) { b.kotak(x, 0, z, 1, 1.7, 1, '#6d3d28'); b.kotak(x, 1.7, z, 1, .1, 1, '#96603a'); b.kotak(x, .55, z + .52, .72, .8, .05, '#f9e2b0', .35); for (let i = 0; i < 4; i++) b.kotak(x, .68 + i * .15, z + .56, .5 - (i % 2) * .1, .04, .02, '#47251c'); },
  meja(b, x, z) { b.kotak(x, .42, z, .9, .08, .7, '#c48a50'); for (const a of [-.36, .36]) for (const c of [-.26, .26]) b.kotak(x + a, 0, z + c, .08, .42, .08, '#96603a'); b.kotak(x - .15, .5, z, .3, .06, .24, '#a81c34'); b.kotak(x + .24, .5, z + .1, .12, .16, .12, '#e4dcff'); },
  pelita(b, x, z) { b.kotak(x, 0, z, .4, .5, .4, '#96603a'); b.kotak(x, .5, z, .26, .14, .26, '#ffc53d'); b.kotak(x, .64, z, .12, .08, .12, '#6d3d28'); },
  pagar(b, x, z) { b.kotak(x, 0, z, .14, .95, .14, '#6d3d28'); b.kotak(x, .35, z, .08, .1, 1.05, '#96603a'); b.kotak(x, .68, z, .08, .1, 1.05, '#96603a'); },
};

// ---------- pelukis ----------
export function buatTiga(kv) {
  const R = new THREE.WebGLRenderer({ canvas: kv, antialias: false, powerPreference: 'high-performance' }); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false;
  const rt = new THREE.WebGLRenderTarget(4, 4, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter });
  const pos = new THREE.ShaderMaterial({ depthTest: false, uniforms: { t: { value: rt.texture }, putih: { value: 0 }, hitam: { value: 0 }, p: { value: PAL.map(p => new THREE.Vector3(...p)) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `precision highp float;uniform sampler2D t;uniform float putih,hitam;uniform vec3 p[${PAL.length}];varying vec2 u;float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
void main(){vec3 c=texture2D(t,u).rgb;float d=b4(gl_FragCoord.xy);c=mix(c,vec3(1.,.97,.9),step(d+.03,putih));c=mix(c,vec3(.043,.027,.094),step(d+.03,hitam));c+=(d-.47)*.085;float m=9.;vec3 o=c;for(int i=0;i<${PAL.length};i++){vec3 q=p[i]-c;float e=dot(q*q,vec3(.9,1.2,.8));if(e<m){m=e;o=p[i];}}gl_FragColor=vec4(o,1.);}` });
  const skrin = new THREE.Scene(), kamS = new THREE.Camera(); const ps = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pos); ps.frustumCulled = false; skrin.add(ps);
  let beban = {}, W = 1, H = 1, lw = 1, lh = 1, sk = 1; const kam = new THREE.PerspectiveCamera(40, 1, .1, 80), grain = butir();
  function saiz(w, h) { const d = devicePixelRatio || 1, px = Math.max(1, Math.round(Math.min(w, h) * d / 208)); sk = px / d; W = w; H = h; lw = Math.ceil(w / sk); lh = Math.ceil(h / sk); R.setPixelRatio(1); R.setSize(lw, lh, false); rt.setSize(lw, lh); kv.style.width = lw * sk + 'px'; kv.style.height = lh * sk + 'px'; }
  function hantar(s, hh = lh) { rt.viewport.set(0, lh - hh, lw, hh); rt.scissor.set(0, lh - hh, lw, hh); rt.scissorTest = true; R.setRenderTarget(rt); R.setClearColor(0x0b0718, 1); R.clear(); R.render(s, kam); beban = { segi: R.info.render.triangles, panggilan: R.info.render.calls }; R.setRenderTarget(null); R.render(skrin, kamS); }

  // === dunia kampung ===
  let D = null; const _o = {};
  const geoOrang = (o, arah, f) => _o[o.id + arah + f] ||= voksel(grid(c => { c.scale(4, 4); lukisOrang(c, 24, 74, o, arah, f * .25, 0); }, 24, 40, 8), 1 / 21, [1, 2, 2.6]);
  const geoPotret = o => { const { g, w, h } = grid(c => { c.scale(5, 5); lukisOrang(c, 19, 78, o, 'bawah', 0, 0); }, 38, 38, 5), [k, c] = kanvas(38, 38); for (let i = 0; i < w * h; i++) if (g[i] >= 0) { c.fillStyle = PALET[g[i]]; c.fillRect(i % w, i / w | 0, 1, 1); } return k; };
  function binaDunia() {
    const S = new THREE.Scene(), lm = lampu.map(([x, y, r, f]) => [x, y + .4, r, LAMPU3(f)]), A = alam(petaCahaya(lm, 0, 0, LEBAR, TINGGI), [0, 0, LEBAR, TINGGI], { kabut: '#17102e', ambien: [.36, .38, .62], bulan: [.13, .13, .24], jarak: [7.5, 15], lantera: .75 });
    const tn = teksTanah(), mt = bahan(A, { peta: tn }), dt = (x0, x1, z0, z1) => { const b = new Binaan(), u = [x0 / LEBAR, x1 / LEBAR], v = [1 - z1 / TINGGI, 1 - z0 / TINGGI]; b.quad([x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], [0, 1, 0], [1, 1, 1], 0, [[u[0], v[0]], [u[1], v[0]], [u[1], v[1]], [u[0], v[1]]]); S.add(new THREE.Mesh(b.siap(), mt)); }; dt(0, LK, 0, 15); dt(0, LK, 17, TK); dt(LK + 6, LEBAR, 0, TINGGI);
    const ta = teksAir(), ar = new Binaan(); ar.quad([0, -.28, 17], [LK, -.28, 17], [LK, -.28, 15], [0, -.28, 15], [0, 1, 0], [1, 1, 1], .25, [[0, 0], [LK / 2, 0], [LK / 2, 1], [0, 1]]); S.add(new THREE.Mesh(ar.siap(), bahan(A, { peta: ta })));
    const BW = {}; for (const k in WIL) BW[k] = new Binaan(); const b = BW.kampung; b.kotak(LK / 2, -.5, 14.99, LK, .5, .04, '#6d3d28'); 
    for (let i = 0; i < 9; i++) b.kotak(20, -.1, 14.7 + i * .32, 2, .12, .29, i % 2 ? '#96603a' : '#c48a50'); for (const x of [18.95, 21.05]) { b.kotak(x, .5, 16, .1, .1, 3.4, '#6d3d28'); for (const z of [14.4, 15.5, 16.5, 17.6]) b.kotak(x, -.4, z, .16, 1.15, .16, '#47251c'); }
    const api = []; for (const o of benda) { if (['pintu', 'pintu2', 'sawahan'].includes(o.jenis)) continue; const x = o.x + o.w / 2, z = o.y + 1 - Math.max(.5, o.h / 2); BENDA3[o.jenis](BW[wilayah(o.x, o.y)], x, z, o); if (o.jenis === 'tiang') api.push([x, 1.4, z]); }
    const mb = bahan(A, { peta: grain, tembus: 1 }), KW = {}; for (const k in WIL) { KW[k] = [new THREE.Mesh(BW[k].siap(), mb)]; S.add(KW[k][0]); }
    const pg = new Binaan(); for (const z of [8.05, 9.95]) pg.kotak(23.5, 0, z, .22, 2.3, .22, '#6d3d28'); pg.kotak(23.5, 2.2, 9, .26, .2, 2.4, '#96603a'); for (let i = 0; i < 4; i++) pg.kotak(23.5, .4 + i * .42, 9, .08, .1, 1.8, '#dc3a48'); pg.kotak(23.42, .9, 9, .1, .6, .4, '#fff08a', .6); const pagar = new THREE.Mesh(pg.siap(), bahan(A, { peta: grain })); S.add(pagar);
    // rumput tinggi
    const rg = new Binaan(), O = [1, 1, 1], uv = [[0, 0], [1, 0], [1, 1], [0, 1]]; rg.quad([-.5, 0, .12], [.5, 0, .12], [.5, .82, -.1], [-.5, .82, -.1], [0, .7, .7], O, 0, uv); rg.quad([-.35, 0, -.3], [.35, 0, .3], [.35, .8, .3], [-.35, .8, -.3], [0, .7, .7], O, 0, uv);
    const W3 = { l: ['#5fae5c', '#98cf6a'], a: ['#2a7fa0', '#5f8a68'], p: ['#35875a', '#5fae5c'], k: ['#66627a', '#5f8a68'], b: ['#23634c', '#35875a'], s: ['#dbf08a', '#98cf6a'], d: ['#52429b', '#5f8a68'] }, M = new THREE.Matrix4(), r = benih(8), rgs = rg.siap(), mr = bahan(A, { peta: teksRumput(), def: { RUMPUT: 1 }, sisi: 1 });
    for (const w in WIL) { const tl = [], [x0, y0, x1, y1] = WIL[w]; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (KAWASAN[peta[y][x]]) tl.push([x, y, peta[y][x]]); if (!tl.length) continue; const rm = new THREE.InstancedMesh(rgs, mr, tl.length * 2); tl.forEach(([x, y, j], i) => { for (const k of [0, 1]) { M.makeScale(r() < .5 ? -1 : 1, .8 + r() * .45, 1).setPosition(x + .5 + (r() - .5) * .16, 0, y + .28 + k * .48); rm.setMatrixAt(i * 2 + k, M); rm.setColorAt(i * 2 + k, new THREE.Color(...rgb(W3[j][r() * 2 | 0]).map(v => v * 1.15))); } }); rm.frustumCulled = false; S.add(rm); KW[w].push(rm); }
    const nyala = apiMesh(A, api); S.add(nyala.m);
    const kg = new Binaan(); kg.kotak(0, 0, 0, .07, .07, .07, '#fff08a', 1); const kn = 46, kl = new THREE.InstancedMesh(kg.siap(), bahan(A), kn), kp = Array.from({ length: kn }, () => [r() * 26 - 13, r() * 26 - 13, r() * 9]); kl.frustumCulled = false; S.add(kl);
    const kol = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(geoHantu('pelesit'), bahan(A, { def: { VOKSEL: 1 }, terang: .48 })), y = bayang(A); m.visible = y.visible = false; S.add(m, y); return { m, y }; });
    const bos = new THREE.Mesh(geoHantu('puaka'), bahan(A, { def: { VOKSEL: 1 }, terang: .25 })); bos.position.set(BOS.x + .5, 0, BOS.y + .45); S.add(bos);
    const tg = new Binaan(); tg.kotak(0, .16, 0, .13, .34, .13, '#ffc53d', 1); tg.kotak(0, 0, 0, .13, .1, .13, '#ffc53d', 1); const tgg = tg.siap(), or = orang.map(o => { const m = new THREE.Mesh(geoOrang(o, 'bawah', 0), bahan(A, { terang: .16 })), t = new THREE.Mesh(tgg, bahan(A)); m.position.set(o.x + .5, 0, o.y + .55); t.position.set(o.x + .5, 2, o.y + .55); S.add(m, t); return { o, m, t }; }); const seru = kol.map(() => { const t = new THREE.Mesh(tgg, bahan(A)); t.visible = false; S.add(t); return t; });
    const pm = new THREE.Mesh(geoOrang({ id: 'aku', ...RUPA }, 'bawah', 0), bahan(A, { terang: .2 })); S.add(pm); const bl = bayang(A); S.add(bl);
    const an = new Binaan(); an.kotak(0, .5, 0, .24, .5, .24, '#ffc53d', 1); an.kotak(0, .32, 0, .62, .2, .24, '#ffc53d', 1); an.kotak(0, .16, 0, .38, .18, .24, '#ff9030', 1); an.kotak(0, 0, 0, .16, .18, .24, '#ff9030', 1); const tuju = new THREE.Mesh(an.siap(), bahan(A)); tuju.visible = false; S.add(tuju); const lg = new THREE.Mesh(new THREE.RingGeometry(.36, .48, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc53d })); lg.visible = false; S.add(lg);
    const BR = { guli: b => { b.kotak(0, .1, 0, .26, .26, .26, '#5cc8ff', .8); b.kotak(.03, .16, .12, .1, .1, .05, '#ffffff', 1); }, kertas: b => { b.kotak(0, .1, 0, .34, .42, .05, '#f9e2b0', .7); for (let i = 0; i < 3; i++) b.kotak(0, .2 + i * .1, .04, .22, .03, .02, '#47251c'); }, tapak: b => { b.kotak(-.12, .02, .08, .16, .03, .3, '#0b0718', 1); b.kotak(.12, .02, -.12, .16, .03, .3, '#0b0718', 1); b.kotak(0, .03, 0, .5, .01, .6, '#52429b', .6); }, serpihan: b => { b.kotak(0, .08, 0, .36, .3, .1, '#e0935a', .6, 0, .3); b.kotak(0, .2, .02, .3, .05, .1, '#ffc53d', 1, 0, .3); }, botol: b => { b.kotak(0, .05, 0, .2, .3, .2, '#5cc8ff', .7); b.kotak(0, .35, 0, .1, .12, .1, '#ffffff', .8); } }, GB = {}; for (const k in BR) { const b = new Binaan(); BR[k](b); GB[k] = b.siap(); }
    const brg = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(GB.guli, bahan(A)); m.visible = false; S.add(m); return m; });
    const api2 = benda.filter(o => ['lentera', 'pelita'].includes(o.jenis)).map(o => { const g = new Binaan(); g.kotak(0, 0, 0, .16, .14, .16, '#d85a18', 1); g.kotak(0, .1, 0, .11, .16, .11, '#ffc53d', 1); const m = new THREE.Mesh(g.siap(), bahan(A)); m.position.set(o.x + .5, o.jenis === 'pelita' ? .72 : .9, o.y + .5); m.visible = false; S.add(m); return [o.id, m]; });
    const og = new Binaan(); og.kotak(0, 0, 0, .1, 1.5, .1, '#6d3d28'); og.kotak(0, .95, 0, 1.3, .1, .1, '#6d3d28'); og.kotak(0, .6, 0, .5, .55, .26, '#a81c34'); og.kotak(0, 1.2, 0, .36, .34, .32, '#e6b878'); og.kotak(0, 1.5, 0, .7, .07, .6, '#ffc53d'); og.kotak(0, 1.56, 0, .34, .18, .3, '#ffc53d'); for (const a of [-.09, .09]) og.kotak(a, 1.34, .17, .07, .09, .03, '#0b0718'); og.kotak(0, 1.25, .17, .18, .04, .03, '#0b0718'); for (const a of [-.62, .62]) og.kotak(a, .84, 0, .14, .22, .1, '#e6b878'); const ogg = og.siap(), oo = benda.filter(o => o.jenis === 'sawahan').map(o => { const m = new THREE.Mesh(ogg, bahan(A, { terang: .15 })); m.position.set(o.x + .5, 0, o.y + .55); S.add(m); return [o.id, m]; });
    const p2 = new Binaan(); for (let i = 0; i < 7; i++) p2.kotak(PINTU2.x + .14 + i * .29, 0, PINTU2.y + .5, .1, 1.5, .1, '#3b3848'); p2.kotak(PINTU2.x + 1, 1.3, PINTU2.y + .5, 2, .12, .14, '#9b98ac'); p2.kotak(PINTU2.x + 1, .6, PINTU2.y + .52, .34, .34, .16, '#dc3a48', .5); const pintu2 = new THREE.Mesh(p2.siap(), bahan(A, { peta: grain })); S.add(pintu2);
    const hg = new Binaan(); hg.kotak(0, 0, 0, .035, .5, .035, '#b5f0ff', .8); const hj = new THREE.InstancedMesh(hg.siap(), bahan(A), 170), hp = Array.from({ length: 170 }, () => [r() * 14 - 7, r() * 7, r() * 16 - 8]); hj.frustumCulled = false; hj.visible = false; S.add(hj);
    D = { KW, tuju, lg, GB, brg, api2, oo, pintu2, hj, hp, kol, seru, S, A, ta, pagar, nyala, kl, kp, bos, or, pm, bl, fx: 0, fz: 0, baru: true };
  }
  const RUPA = { baju: '#dc3a48', kain: '#372a6b', rambut: '#17102e', lampu: 1 };
  const bayang = A => { const m = new THREE.Mesh(new THREE.CircleGeometry(.34, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0b0718, transparent: true, opacity: .55, depthWrite: false })); m.position.y = .02; return m; };
  function apiMesh(A, t) { const g = new Binaan(); g.kotak(0, 0, 0, .22, .16, .22, '#d85a18', 1); g.kotak(0, .12, 0, .16, .18, .16, '#ff9030', 1); g.kotak(0, .28, 0, .09, .16, .09, '#fff08a', 1); const m = new THREE.InstancedMesh(g.siap(), bahan(A), t.length), M = new THREE.Matrix4(); m.frustumCulled = false; return { m, gerak(masa) { const f = Math.floor(masa * 10); t.forEach(([x, y, z], i) => { M.makeScale(1, .85 + ((f * 7 + i * 3) % 5) * .13, 1).setPosition(x + ((f + i) % 3 - 1) * .015, y, z); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; } }; }
  const suasana = { fasa: 1, hujan: 0, purnama: 0, tuju: null, barang: [], api: {}, hala: {} };
  const PUTAR = { bawah: 0, atas: Math.PI, kanan: Math.PI / 2, kiri: -Math.PI / 2 };
  function jalan(P, G, dt, masa, liar = [], ikut) {
    if (!D) binaDunia(); const { A, pm } = D; A.masa.value = masa; const x = P.px + .5, z = P.py + .5; if (D.baru || Math.hypot(D.fx - x, D.fz - z) > 6) { D.fx = x; D.fz = z; D.baru = false; } const k = 1 - Math.exp(-dt * 9); D.fx += (x - D.fx) * k; D.fz += (z - D.fz) * k;
    const f = P.gerak > 0 ? [1, 0, 3, 0][Math.floor((P.fasa || 0) * 4) % 4] : 0; pm.geometry = geoOrang({ id: 'aku', ...RUPA }, P.arah, f); pm.position.set(x, f ? .04 : 0, z + .05); D.bl.position.set(x, .02, z + .05); A.fokus.value.set(x, 0, z);
    D.ta.offset.x = Math.floor(masa * 6) / 32; D.pagar.visible = !G.pagar; const wl = wilayah(P.x, P.y); for (const k in D.KW) for (const m of D.KW[k]) m.visible = k === wl;
    const s = suasana, SU = [[.5, .36, .5], [.36, .38, .62], [.24, .27, .5]][s.fasa]; A.ambien.value.set(...(wl === 'rumah' ? [.42, .36, .4] : SU).map(v => v * (s.hujan ? .84 : 1) * (s.purnama ? 1.22 : 1))); A.kabut.value.set(...rgb(wl === 'kdalam' ? '#0f2a26' : s.fasa === 0 ? '#3a0a1c' : '#17102e'));
    D.hj.visible = !!s.hujan && wl !== 'rumah'; if (D.hj.visible) { const M = new THREE.Matrix4(); D.hp.forEach(([a, h, b], i) => { M.makeTranslation(x + a, ((h - masa * 11) % 7 + 7) % 7, z + b); D.hj.setMatrixAt(i, M); }); D.hj.instanceMatrix.needsUpdate = true; }
    D.tuju.visible = D.lg.visible = !!s.tuju; if (s.tuju) { D.tuju.position.set(s.tuju[0] + .5, (s.tuju[2] || 1.9) + (Math.floor(masa * 5) % 3) * .12, s.tuju[1] + .5); D.tuju.rotation.y = Math.floor(masa * 6) * .4; D.lg.position.set(s.tuju[0] + .5, .04, s.tuju[1] + .5); }
    D.brg.forEach((m, i) => { const o = s.barang[i]; m.visible = !!o; if (!o) return; m.geometry = D.GB[o.r] || D.GB.guli; m.position.set(o.x + .5, o.r === 'tapak' ? 0 : .12 + (Math.floor(masa * 5 + i) % 4) * .05, o.y + .5); m.rotation.y = o.r === 'tapak' ? 0 : Math.floor(masa * 6) * .35; });
    for (const [id, m] of D.api2) { m.visible = !!s.api[id]; m.scale.y = 1 + (Math.floor(masa * 10) % 3) * .16; } for (const [id, m] of D.oo) { m.visible = !(s.hilang || {})[id]; m.rotation.y = -(s.hala[id] || 0) * Math.PI / 2; } D.pintu2.visible = !s.pintu2; D.nyala.gerak(masa); const M = new THREE.Matrix4(); D.kp.forEach(([a, b, c], i) => { const s = Math.sin(masa * 1.5 + c) > 0 ? 1 : .001; M.makeScale(s, s, s).setPosition(x + ((a - x) % 26 + 39) % 26 - 13 + Math.sin(masa * .4 + c) * 1.3, .7 + Math.sin(masa * .7 + c) * .4, z + ((b - z) % 26 + 39) % 26 - 13 + Math.cos(masa * .33 + c)); D.kl.setMatrixAt(i, M); }); D.kl.instanceMatrix.needsUpdate = true;
    for (const { o, m, t } of D.or) { m.geometry = geoOrang(o, o.arah || 'bawah', 0); t.visible = false; m.visible = D.or.length > 0 && !(s.sorok || {})[o.id]; t.position.y = 1.95 + (Math.floor(masa * 3) % 2) * .1; } // pengikut: ketua pasukan berjalan setapak di belakang
    const s0 = ikut ? [{ m: ikut, px: P.jx === undefined || (P.jx === P.x && P.jy === P.y) ? P.px : P.gerak > 0 ? P.jx - (P.dx0 ?? P.dx) * P.gerak : P.jx, py: P.jy === undefined || (P.jx === P.x && P.jy === P.y) ? P.py : P.gerak > 0 ? P.jy - (P.dy0 ?? P.dy) * P.gerak : P.jy, arah: P.arah, f: 0, ikut: 1 }] : [];
    if (ikut && P.jx === P.x && P.jy === P.y) s0.length = 0; const smua = [...s0, ...liar]; D.kol.forEach((q, i) => { const h = smua[i]; q.m.visible = q.y.visible = !!h; D.seru[i].visible = !!h && (h.sedar > 0 || !!h.jarang); if (!h) return; const id = h.m.id + (h.m.kl ? '*' : ''); q.m.geometry = geoHantu(id); const y = diam(h.m.id, masa + h.f) * .6, X = h.px + .5, Z = h.py + .5; q.m.position.set(X, y, Z); let d = PUTAR[h.arah] * .92 - q.m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); q.m.rotation.y += d * Math.min(1, dt * 10); q.m.scale.setScalar(h.ikut ? .6 : h.tetap ? 1.05 : .74); q.m.material.uniforms.kilat.value = (h.m.kl || h.jarang) && Math.floor(masa * 6 + h.f) % 9 === 0 ? 1 : 0; q.y.position.set(X, .02, Z); D.seru[i].position.set(X, 1.55 + (Math.floor(masa * 8) % 2) * .08, Z); });
    D.bos.position.y = 0; D.bos.scale.set(.95, .95 + (Math.floor(masa * 2) % 2) * .025, .95);
    const as = lw / lh, jr = 15, v = Math.max(Math.tan(.32), 3.75 / (jr * as)); kam.fov = Math.min(1.15, 2 * Math.atan(v)) * 180 / Math.PI; kam.aspect = as; kam.updateProjectionMatrix(); const pit = .86, tz = D.fz - .4 + (as < 1 ? .9 : .3); kam.position.set(D.fx, Math.sin(pit) * jr, tz + Math.cos(pit) * jr); kam.lookAt(D.fx, .4, tz); hantar(D.S);
  }

  // === gelanggang lawan dan tajuk ===
  let E = null; const cA = new THREE.Vector3(-1.25, 0, 1.9), cB = new THREE.Vector3(1.3, 0, -1.7), zr = []; let gegar = 0, slo = 0;
  const TEMA = { l: ['#241a4a', '#23634c', '#96603a'], a: ['#12304a', '#1c4f6e', '#66627a'], p: ['#241a4a', '#184238', '#96603a'], k: ['#241a4a', '#3b3848', '#66627a'], b: ['#0c1a30', '#184238', '#6d3d28'], s: ['#372a6b', '#5fae5c', '#96603a'], d: ['#0c1a30', '#3b3848', '#52429b'], f: ['#3a0a1c', '#47251c', '#96603a'], c: ['#372a6b', '#701028', '#c48a50'] };
  function binaArena() {
    const S = new THREE.Scene(), tr = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + .31; if (Math.sin(a) < .55) tr.push([Math.cos(a) * 4.7, Math.sin(a) * 4.7]); } const A = alam(petaCahaya(tr.map(([x, z]) => [x, z, 4.4, [.8, .47, .24]]), -14, -14, 28, 28), [-14, -14, 28, 28], { kabut: '#241a4a', ambien: [.46, .44, .66], bulan: [.32, .2, .3], jarak: [9, 24], lantera: .3 });
    const b = new Binaan(), r = benih(12); for (let i = 0; i < 26; i++) for (let k = 0; k < 26; k++) { const x = -13 + i + .5, z = -15 + k + .5, d = Math.hypot(x, z); b.kotak(x, -.4, z, 1, d < 4.6 ? .4 : .34 + r() * .1, 1, d < 4.6 ? r() < .2 ? '#e6b878' : '#c48a50' : ['#23634c', '#184238', '#35875a'][r() * 3 | 0]); }
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; b.kotak(Math.cos(a) * 4.95, 0, Math.sin(a) * 4.95, .8, .2 + r() * .14, .5, i % 2 ? '#66627a' : '#9b98ac', 0, -a + 1.57); } for (const [x, z] of tr) BENDA3.tiang(b, x, z);
    for (let i = 0; i < 26; i++) { const x = -13 + i * 1.05, z = -8.6 - r() * 4; BENDA3[r() < .72 ? 'pokok' : 'kelapa'](b, x, z, { s: r() }); } BENDA3.rumah(b, -6.6, -7.6, { warna: '#1c4f6e', bumbung: '#a81c34' }); BENDA3.pisang(b, 6.2, -5.2, { s: .3 }); BENDA3.pisang(b, 7.3, -6.2, { s: .8 }); BENDA3.nisan(b, 6, -3, { s: .4 }); BENDA3.nisan(b, -6.3, -3.4, { s: .9 });
    S.add(new THREE.Mesh(b.siap(), bahan(A, { peta: grain }))); const ny = apiMesh(A, tr.map(([x, z]) => [x, 1.4, z])); S.add(ny.m);
    const [lk, lc] = kanvas(8, 64), lt = piksel(lk), lm = new THREE.MeshBasicMaterial({ map: lt, depthWrite: false, fog: false }), lg = new THREE.Mesh(new THREE.PlaneGeometry(200, 34), lm); lt.magFilter = THREE.LinearFilter; lg.position.set(0, 12, -26); lg.renderOrder = -3; S.add(lg);
    const sg = new THREE.BufferGeometry(), sp = []; for (let i = 0; i < 90; i++) sp.push((r() - .5) * 60, 3 + r() * 24, -25.5); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); const bt = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xf9e2b0, size: 1, sizeAttenuation: false, depthWrite: false })); bt.renderOrder = -2; S.add(bt);
    const bu = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: teksBulan(), alphaTest: .5, depthWrite: false })); bu.position.set(-2.4, 9, -24); bu.renderOrder = -1; S.add(bu);
    const hm = () => { const m = new THREE.Mesh(geoHantu('pocong'), bahan(A, { def: { VOKSEL: 1 }, terang: .34 })), y = bayang(A); y.scale.setScalar(2.4); m.visible = y.visible = false; S.add(m, y); m.bl = y; return m; }, mA = hm(), mB = hm(), klon = Array.from({ length: 6 }, hm);
    const zg = new Binaan(); zg.kotak(0, -.5, 0, 1, 1, 1, '#ffffff', 1); const zm = new THREE.InstancedMesh(zg.siap(), bahan(A), 340); zm.setColorAt(0, new THREE.Color(1, 1, 1)); zm.frustumCulled = false; S.add(zm);
    const jg = new Binaan(); jg.kotak(0, 0, 0, .56, .1, .56, '#b5f0ff'); for (const [x, z, w, d] of [[.27, 0, .06, .6], [-.27, 0, .06, .6], [0, -.27, .5, .06]]) jg.kotak(x, .08, z, w, .5, d, '#9fd6d8', .5); for (const x of [-.27, .27]) jg.kotak(x, .08, .27, .08, .5, .08, '#b5f0ff', .7); jg.kotak(0, .56, 0, .5, .08, .5, '#dc3a48'); jg.kotak(0, .64, 0, .44, .16, .44, '#96603a'); const jr = new THREE.Group(), JR = {}, bot = {
      balang: jg,
      kicap: b => { b.kotak(0, 0, 0, .44, .5, .44, '#5b2a18', .25); b.kotak(0, .12, 0, .47, .24, .47, '#ffc53d', .4); b.kotak(0, .17, 0, .48, .14, .3, '#dc3a48', .4); b.kotak(0, .5, 0, .3, .12, .3, '#5b2a18', .25); b.kotak(0, .62, 0, .17, .24, .17, '#8a4a26', .25); b.kotak(0, .86, 0, .21, .1, .21, '#dc3a48', .4); },
      buluh: b => { b.kotak(0, 0, 0, .38, .74, .38, '#7fae4a'); for (const y of [0, .34, .68]) b.kotak(0, y, 0, .43, .07, .43, '#4f7a32'); b.kotak(0, .75, 0, .3, .1, .3, '#3f9a4a'); b.kotak(.1, .82, 0, .1, .2, .24, '#54c060', 0, .4); b.kotak(-.1, .82, .04, .1, .16, .24, '#3f9a4a', 0, -.5); },
      sayong: b => { b.kotak(0, 0, 0, .4, .08, .4, '#57454f'); b.kotak(0, .08, 0, .6, .26, .6, '#75606c'); b.kotak(0, .34, 0, .42, .08, .42, '#a58e9a'); b.kotak(0, .42, 0, .2, .1, .2, '#57454f'); b.kotak(0, .52, 0, .32, .18, .32, '#75606c'); b.kotak(0, .7, 0, .15, .16, .15, '#57454f'); b.kotak(0, .86, 0, .26, .06, .26, '#a58e9a'); },
      buli: b => { b.kotak(0, 0, 0, .38, .08, .38, '#7a4dd0', .3); b.kotak(0, .08, 0, .58, .34, .58, '#7a4dd0', .3); b.kotak(-.1, .2, .02, .42, .16, .58, '#b58cff', .4); b.kotak(0, .42, 0, .4, .08, .4, '#7a4dd0', .3); b.kotak(0, .5, 0, .13, .28, .13, '#b58cff', .3); b.kotak(0, .78, 0, .19, .08, .19, '#ffc53d', .5); },
      tempayan: b => { b.kotak(0, 0, 0, .46, .1, .46, '#b8683a'); b.kotak(0, .1, 0, .7, .42, .7, '#c9763f'); b.kotak(0, .28, 0, .73, .08, .73, '#ffc53d', .5); b.kotak(0, .52, 0, .5, .08, .5, '#b8683a'); b.kotak(0, .6, 0, .64, .08, .64, '#e0935a'); b.kotak(0, .68, 0, .5, .06, .5, '#ffc53d', .5); },
    };
    for (const k in bot) { let b = bot[k]; if (typeof b === 'function') { b = new Binaan(); bot[k](b); } JR[k] = new THREE.Mesh(b.siap(), bahan(A, { terang: .4 })); JR[k].visible = false; jr.add(JR[k]); }
    const ig = new Binaan(); ig.kotak(0, .12, 0, .36, .34, .36, '#ffffff', 1); ig.kotak(-.08, .3, .19, .07, .08, .02, '#0b0718', 1); ig.kotak(.08, .3, .19, .07, .08, .02, '#0b0718', 1); const isiJ = new THREE.InstancedMesh(ig.siap(), bahan(A), 1); isiJ.setMatrixAt(0, new THREE.Matrix4()); isiJ.setColorAt(0, new THREE.Color(1, 1, 1)); isiJ.frustumCulled = false; jr.add(isiJ); jr.visible = false; S.add(jr);
    E = { S, A, ny, lc, lt, bu, mA, mB, klon, zm, jr, JR, isiJ, tema: '', sud: 0, zum: 0, fokus: null };
  }
  function tema(k) { const t = TEMA[k] || TEMA.c; if (E.tema === k) return; E.tema = k; const g = E.lc.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#0b0718'); g.addColorStop(.45, t[0]); g.addColorStop(.95, k === 'k' ? '#66627a' : '#701028'); E.lc.fillStyle = g; E.lc.fillRect(0, 0, 8, 64); E.lt.needsUpdate = true; E.A.kabut.value.set(...rgb(t[0])); }
  // gaya gerak: terapung, melompat, atau bernafas, dalam langkah kasar supaya rasa 8-bit
  const APUNG = ['pontianak', 'langsuir', 'penanggal', 'pelesit', 'mambang', 'polong', 'bolaapi', 'pelesitjelma'], q8 = v => Math.round(v * 22) / 22;
  const diam = (id, t) => { const b = id.split('+')[0], T = Math.floor(t * 10) / 10; if (APUNG.includes(b)) return .22 + q8(Math.sin(T * 2.2) * .13); if (b === 'pocong' || b === 'pocongtua' || b === 'orangorang') return q8(Math.max(0, Math.sin(T * 3.4)) * .26); return q8(Math.max(0, Math.sin(T * 4)) * .05); };
  function letak(m, o, p, putar, s, masa) {
    m.visible = m.bl.visible = !!(o && o.m && o.pecah < 1); if (!m.visible) return; m.geometry = geoHantu(o.m.id + (o.m.kl ? '*' : '')); const y = diam(o.m.id, masa + p.x) * (o.pecah ? 0 : 1) + (o.y || 0); m.position.set(p.x + (o.x || 0), y, p.z + (o.z || 0)); m.rotation.set(o.condong || 0, putar + (o.putar || 0), 0); const k = s * (o.zoom || 1); m.scale.setScalar(k); m.material.uniforms.kilat.value = o.putih > .5 ? 1 : o.putih > .2 ? .4 : 0; m.material.uniforms.pecah.value = o.pecah || 0; m.material.uniforms.terang.value = o.purba ? .5 : .34; m.bl.position.set(m.position.x, .025, m.position.z); m.bl.scale.setScalar(2.4 * Math.max(.3, 1 - y * .22) * (1 - (o.pecah || 0)));
  }
  function zarahGerak(dt) { const M = new THREE.Matrix4(), C = new THREE.Color(); let n = 0; for (let i = zr.length - 1; i >= 0; i--) { const z = zr[i]; z.t += dt; if (z.t > z.u) { zr.splice(i, 1); continue; } if (z.t < 0 || n >= 340) continue; z.vy -= (z.g || 0) * dt; z.x += z.vx * dt; z.y += z.vy * dt; z.z += z.vz * dt; if (z.y < .05 && z.g) { z.y = .05; z.vy *= -.35; } const s = z.r * Math.ceil((1 - z.t / z.u) * 4) / 4; M.makeScale(s, s, s).setPosition(z.x, z.y, z.z); E.zm.setMatrixAt(n, M); E.zm.setColorAt(n, C.setRGB(...z.w)); n++; } E.zm.count = n; E.zm.instanceMatrix.needsUpdate = true; if (E.zm.instanceColor) E.zm.instanceColor.needsUpdate = true; }
  const tmb = z => { if (zr.length < 330) zr.push({ t: 0, u: .6, r: .13, g: 7, vx: 0, vy: 0, vz: 0, ...z, w: rgb(z.w) }); };
  const titik = s => { const p = s === 'A' ? cA : cB; return [p.x, 1.15, p.z]; };
  const percik = (s, w, n, k = 3) => { const [x, y, z] = titik(s); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = rawak(.3, 1) * k; tmb({ x, y: y + rawak(-.5, .5), z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rawak(.5, 1.4) * k, w: i % 4 ? w : '#ffffff', r: rawak(.08, .2), u: rawak(.4, .9) }); } };
  const peluru = (a, b, w, n = 12, u = .3) => { const [x, y, z] = titik(a), [x1, y1, z1] = titik(b); for (let i = 0; i < n; i++) tmb({ x, y: y + .1, z, vx: (x1 - x) / u + rawak(-.7, .7), vy: (y1 - y) / u + rawak(-.7, .7), vz: (z1 - z) / u + rawak(-.7, .7), t: -i * .012, u, g: 0, r: rawak(.12, .26), w }); };

  function kamera(masa, h, L) {
    const as = lw / h; kam.aspect = as; const luas = Math.min(1, as), v = as < 1 ? 50 : as > 1.7 ? 33 : 40; kam.fov = v; kam.updateProjectionMatrix(); const s = Math.sin(masa * .25) * .28, z = E.zum, p = new THREE.Vector3(-.5 + s, 2.75, as < 1 ? 8.5 : 8.1), t = new THREE.Vector3(.1, as < 1 ? 1.0 : 1.05, -.6);
    if (E.fokus) { const f = E.fokus === 'A' ? cA : cB, dp = new THREE.Vector3(f.x + (E.fokus === 'A' ? 1.7 : -.4), E.fokus === 'A' ? 1 : 1.3, f.z + (E.fokus === 'A' ? 3.1 : 3.5)), dt = new THREE.Vector3(f.x, 1.25, f.z); p.lerp(dp, z); t.lerp(dt, z); } if (gegar > 0) { p.x += rawak(-1, 1) * gegar; p.y += rawak(-1, 1) * gegar; } kam.position.copy(p); kam.lookAt(t);
  }
  function lawan(L, dt, masa, ph) {
    if (!E) binaArena(); tema(L.kawasan || 'c'); const h = Math.max(20, Math.round((H - ph) / sk)); E.A.masa.value = masa; E.ny.gerak(masa); E.bu.scale.setScalar(L.jenis === 'bos' ? 1.55 : 1); E.klon.forEach(k => { k.visible = k.bl.visible = !!k.on; if (k.on) k.bl.position.set(k.position.x, .025, k.position.z); });
    letak(E.mA, L.A, cA, 2.55, .92, masa); letak(E.mB, L.B, cB, -.3, L.jenis === 'bos' ? 1.4 : 1.05, masa); E.A.gelap.value = L.gelap || 0;
    const b = L.balang; E.jr.visible = !!b; if (b) { const p = b.p; E.jr.position.set(cA.x + (cB.x - cA.x) * p + (p >= 1 ? Math.round(Math.sin(masa * 24)) * (b.goyang || 0) * .012 : 0), 1.1 * (1 - p) + Math.sin(p * Math.PI) * 2.3, cA.z + (cB.z - cA.z) * p); E.jr.rotation.set(p < 1 ? -p * 9 : 0, p < 1 ? 0 : -.25, p < 1 ? 0 : Math.round(Math.sin(masa * 24)) * (b.goyang || 0) * .02); E.jr.scale.setScalar(p < 1 ? .8 : 1.35); for (const k in E.JR) E.JR[k].visible = k === (b.j || 'balang'); E.isiJ.visible = !!b.isi && (b.j || 'balang') === 'balang'; if (b.isi) { E.isiJ.setColorAt(0, new THREE.Color(...rgb(b.isi))); E.isiJ.instanceColor.needsUpdate = true; } }
    zarahGerak(dt); gegar = Math.max(0, gegar - dt * .9); kamera(masa, h, L); hantar(E.S, h);
  }
  function tajuk(masa) {
    if (!E) binaArena(); tema('c'); E.A.masa.value = masa; E.A.gelap.value = 0; E.ny.gerak(masa); E.jr.visible = false; E.bu.scale.setScalar(1.7); const as = lw / lh, l = as < 1 ? 1 : 1.35;
    [['puaka', 0, -1.6, 1.75], ['pontianak', 1.25 * l, .3, 1.1], ['pocong', -1.15 * l, .5, 1.05], ['toyol', .15, 1.7, .85], ['harimau', -2.1 * l, -.9, 1.1], ['langsuir', 2.2 * l, -1, 1.1]].forEach(([id, x, z, s], i) => letak(E.klon[i], { m: { id }, pecah: 0, putih: 0, zoom: 1 }, new THREE.Vector3(x, 0, z), -x * .13, s, masa + i)); E.mA.visible = E.mB.visible = E.mA.bl.visible = E.mB.bl.visible = false; E.bu.position.x = 0;
    zarahGerak(.016); kam.aspect = as; kam.fov = as < 1 ? 62 : 44; kam.updateProjectionMatrix(); kam.position.set(Math.sin(masa * .3) * .9, 2.2, as < 1 ? 9.2 : 9); kam.lookAt(0, as < 1 ? 1.9 : 2.1, -1); hantar(E.S);
  }
  const tutupTajuk = () => { E.klon.forEach(k => k.on = false); E.bu.position.x = -2.4; };
  function unjur(s, ph) { const p = new THREE.Vector3(...titik(s)); p.y += 1; p.project(kam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * (H - ph)]; }

  // Kuasa muktamad: setiap elemen ada babak sendiri; pocong dan toyol ada babak khas. pukul() dipanggil bila kena.
  async function muktamad(L, sA, id, warna, anim, pukul) {
    const a = L[sA], sB = sA === 'A' ? 'B' : 'A', T = sA === 'A' ? cB : cA, F = sA === 'A' ? cA : cB, e = spesis(id).e, bd = id.split('+')[0]; E.fokus = sA; await anim(420, p => { E.zum = p; L.gelap = p * .55; }); percik(sA, warna, 26, 2.4); await anim(360, p => { a.putar = Math.floor(p * 8) / 8 * 6.283; a.zoom = 1 + p * .15; }); a.putar = 0; await anim(200, p => { E.zum = 1 - p; });
    if (bd === 'pocong' || bd === 'pocongtua') { await anim(260, p => a.y = p * p * 9); a.x = T.x - F.x; a.z = T.z - F.z; await anim(330, () => 0); await anim(170, p => a.y = 9 * (1 - p)); gegar = .5; for (let i = 0; i < 40; i++) { const q = i / 40 * 6.28; tmb({ x: T.x, y: .1, z: T.z, vx: Math.cos(q) * 6, vz: Math.sin(q) * 6, vy: 1.5, w: i % 2 ? '#e6b878' : warna, r: .24, u: .7 }); } await pukul(); await anim(260, p => { a.x = (T.x - F.x) * (1 - p); a.z = (T.z - F.z) * (1 - p); a.y = Math.sin(p * 3.14) * 1.6; }); a.x = a.z = a.y = 0; }
    else if (bd === 'toyol' || bd === 'toyolraja') { const k = E.klon.slice(0, 5); k.forEach((m, i) => { m.on = true; m.geometry = geoHantu(id); m.material.uniforms.pecah.value = 0; m.material.uniforms.kilat.value = 0; m.scale.setScalar(.5); m.rotation.y = Math.atan2(T.x - F.x, T.z - F.z); m.bl.scale.setScalar(1.2); }); await anim(620, p => k.forEach((m, i) => { const q = Math.max(0, Math.min(1, p * 1.5 - i * .1)); m.position.set(F.x + (T.x - F.x) * q + (i - 2) * .42 * (1 - q * .4), Math.abs(Math.sin(p * 20 + i)) * .3, F.z + (T.z - F.z) * q + Math.cos(i * 2.2) * .5); })); gegar = .3; await pukul(); await anim(300, p => k.forEach((m, i) => { m.material.uniforms.pecah.value = p; })); k.forEach(m => m.on = false); }
    else { const n = 60; await anim(620, p => { for (let i = 0; i < 6; i++) { const q = Math.random() * 6.28, r = rawak(.3, 1.5), X = T.x + Math.cos(q) * r, Z = T.z + Math.sin(q) * r; if (e === 'api') tmb({ x: X, y: 6, z: Z, vy: -9, vx: -1, g: 0, u: .66, r: rawak(.2, .4), w: i % 2 ? '#ff9030' : '#ffc53d' }); else if (e === 'air') { const s = p * 14 + i; tmb({ x: T.x + Math.cos(s) * 1.4, y: .1 + p * 2.6, z: T.z + Math.sin(s) * 1.4, vy: 1, g: 0, u: .5, r: .24, w: i % 2 ? '#5cc8ff' : '#b5f0ff' }); } else if (e === 'angin') { const s = p * 22 + i; tmb({ x: T.x + Math.cos(s) * (.4 + i * .22), y: i * .45, z: T.z + Math.sin(s) * (.4 + i * .22), g: 0, u: .35, r: .2, w: i % 2 ? '#9fd6d8' : '#e4dcff' }); } else if (e === 'tanah') tmb({ x: X, y: 0, z: Z, vy: rawak(5, 8), g: 14, u: .8, r: rawak(.24, .5), w: i % 2 ? '#6d3d28' : '#5fae5c' }); else tmb({ x: T.x + Math.cos(q) * 2.6, y: rawak(.2, 2.6), z: T.z + Math.sin(q) * 2.6, vx: -Math.cos(q) * 6, vz: -Math.sin(q) * 6, g: 0, u: .42, r: .24, w: i % 2 ? '#7d6bd0' : '#0b0718' }); } gegar = .06; }); gegar = .4; await pukul(); }
    await anim(260, p => { L.gelap = .55 * (1 - p); a.zoom = 1.15 - p * .15; }); a.zoom = 1; L.gelap = 0; E.fokus = null; E.zum = 0;
  }
  return { suasana, potret: (o) => geoPotret(o), saiz, jalan, lawan, tajuk, tutupTajuk, percik, peluru, unjur, muktamad, fokus(s, z) { if (E) { E.fokus = s; E.zum = z; } }, gegar(v) { gegar = Math.max(gegar, v); }, tabir(p, h) { pos.uniforms.putih.value = p; pos.uniforms.hitam.value = h; }, bersih() { zr.length = 0; }, panas() { if (!D) binaDunia(); if (!E) binaArena(); }, maklumat: () => ({ ...beban, lw, lh }) };
}
