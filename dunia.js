// Peta kampung: susun jubin, lukis sekali ke kanvas besar, dan senarai benda serta orang.
// Kampung kekal di (0,0) saiz LK x TK supaya simpanan lama sah. Wilayah lain duduk jauh di kanan dan bawah peta yang sama.
const JUBIN = 48, LK = 42, TK = 34, LEBAR = 116, TINGGI = 46;
const WIL = { kampung: [0, 0, 42, 34], sawah: [55, 0, 83, 25], kdalam: [89, 0, 113, 27], rumah: [56, 35, 70, 46] };
const NAMA_WIL = { kampung: 'Kampung', sawah: 'Sawah Hujung', kdalam: 'Kubur Dalam', rumah: 'Rumah Atuk' };
const wilayah = (x, y) => Object.keys(WIL).find(k => { const [a, b, c, d] = WIL[k]; return x >= a && x < c && y >= b && y < d; }) || 'kampung';
// Kawasan hantu liar: [nama, tahap rendah, tahap tinggi, {hantu biasa: berat}, {hantu jarang: syarat}]
// Syarat: f fasa malam (0 senja, 1 malam, 2 lewat malam), h hujan, p bulan penuh. Gred B dan A hanya keluar melalui kesan.
const KAWASAN = {
  l: ['Padang Lalang', 2, 4, { pelesit: 5, toyol: 5, jembalang: 4, pocong: 2 }, { mambang: { f: [0] } }],
  a: ['Tebing Sungai', 4, 6, { jembalang: 4, pelesit: 3, lumpur: 3 }, { air: { h: 1 } }],
  p: ['Kebun Pisang', 5, 8, { minyak: 4, toyol: 3, pelesit: 3, bajang: 1.2 }, { pontianak: { f: [2] }, langsuir: { f: [2], p: 1 } }],
  s: ['Sawah Hujung', 7, 9, { orangorang: 5, lumpur: 4, pelesit: 3 }, { mambang: { f: [0] }, air: { h: 1 } }],
  k: ['Kubur Lama', 8, 11, { pocong: 5, jerangkung: 5, bolaapi: 3 }, { polong: { f: [1, 2] } }],
  d: ['Kubur Dalam', 11, 13, { jerangkung: 5, pocong: 4, bolaapi: 4 }, { bangkit: { f: [2] }, penanggal: { f: [1, 2], p: 1 } }],
  b: ['Hutan Buluh', 14, 17, { galah: 5, bajang: 5 }, { nenek: { f: [1, 2] } }],
};
const peta = [], benda = [], lampu = [], orang = [];
const J = (x, y) => (peta[y] && peta[y][x]) || '#';
const _r = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(77);

// ---------- peta wilayah lain ----------
const SAWAH = [
  '############--############',
  '#J.........J--J.........J#',
  '#.ssssssss..--..ssssssss.#',
  '#.ssssssss..--..ssssssss.#',
  '#.sssOssss..--..ssssOsss.#',
  '#.ssssssss..--..ssssssss.#',
  '#.ssssssss..--..ssssssss.#',
  '#.ssssssss..--..ssssssss.#',
  '#L..........--...........#',
  '#.----------------------.#',
  '#.----------------------.#',
  '#J..........--...........#',
  '#.ssssssss..--J..........#',
  '#.ssssssss..--...........#',
  '#.ssssssss..-----------..#',
  '#.ssssssss..--..ssssss...#',
  '#.sssOssss..--..ssssss.J.#',
  '#.ssssssss..--..ssssss...#',
  '#.ssssssss..--..ssssss.G.#',
  '#.ssssssss..--..ssssss...#',
  '#.ssssssss.J..J.ssssss...#',
  '#........................#',
  '##########################',
];
const KDALAM = [
  '######################',
  '#ddddd.TTTTTTTT.ddddd#',
  '#ndndd.T......T.dndnd#',
  '#ddddd.T......T.ddddd#',
  '#dndnd.T......T.ndndd#',
  '#ddddd.T......T.ddddd#',
  '#TT.TTTTTTT..TTTTT.TT#',
  '#J...................#',
  '#..n1......--...n2..J#',
  '#..........--........#',
  '#TTTTTTT...--..TTTTTT#',
  '#ddddddT...--..Tddddd#',
  '#ndndddT...--..Tdndnd#',
  '#dddddd....--...ddddd#',
  '#dndnddT...--..Tdndnd#',
  '#ddddddT...--..Tddddd#',
  '#TTTTTTT...--..TTTTTT#',
  '#J.........--........#',
  '#...n3.....--...n4..J#',
  '#..........--........#',
  '#dddddd....--...ddddd#',
  '#dndndd...J--J..dndnd#',
  '#dddddd....--...ddddd#',
  '###########--#########',
];
const RUMAH = [
  'DDDDDDDDDD',
  'DPfffSff4D',
  'DffffffffD',
  'D1fffffMfD',
  'DffffffffD',
  'DKfffff3fD',
  'D2fffffffD',
  'DDDffDDDDD',
];
const PINTU2 = { x: 101, y: 7 }; // pintu bilik Pocong Tua
// Laluan antara wilayah: pijak jubin, pindah ke (kx, ky)
const LALUAN = [
  { x: 19, y: 31, kx: 68, ky: 2, a: 'bawah', w: 'sawah' }, { x: 20, y: 31, kx: 69, ky: 2, a: 'bawah', w: 'sawah' },
  { x: 68, y: 1, kx: 19, ky: 30, a: 'atas', w: 'kampung' }, { x: 69, y: 1, kx: 20, ky: 30, a: 'atas', w: 'kampung' },
  { x: 101, y: 24, kx: 9, ky: 3, a: 'bawah', w: 'kampung' }, { x: 102, y: 24, kx: 9, ky: 3, a: 'bawah', w: 'kampung' },
  { x: 61, y: 44, kx: 15, ky: 29, a: 'bawah', w: 'kampung' }, { x: 62, y: 44, kx: 15, ky: 29, a: 'bawah', w: 'kampung' },
];
const MASUK = { rumah: [15, 29, 61, 43], kdalam: [9, 3, 101, 23], sawah: [19, 30, 68, 2] }; // [tempat di kampung, tempat muncul]

(function bina() {
  for (let y = 0; y < TINGGI; y++) peta.push(Array(LEBAR).fill('#'));
  for (let y = 0; y < TK; y++) for (let x = 0; x < LK; x++) peta[y][x] = '.';
  const kotak = (x0, y0, x1, y1, j) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) peta[y][x] = j; };
  const tepi = (x, y) => x < 2 || y < 2 || x > LK - 3 || y > TK - 3;
  kotak(0, 15, LK - 1, 16, 'w');                              // sungai
  kotak(19, 14, 20, 17, '=');                                    // jambatan
  // jalan tanah
  kotak(19, 17, 20, 30, '-'); kotak(9, 23, 32, 24, '-'); kotak(19, 8, 20, 14, '-'); kotak(8, 8, 33, 9, '-');
  kotak(33, 5, 34, 9, '-'); kotak(14, 21, 14, 23, '-'); kotak(26, 21, 26, 23, '-');
  // kawasan hantu
  const tompok = (x0, y0, x1, y1, j) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (peta[y][x] === '.' && (_r() < .9)) peta[y][x] = j; };
  tompok(3, 19, 9, 22, 'l'); tompok(3, 25, 10, 30, 'l'); tompok(3, 23, 7, 24, 'l');
  tompok(32, 19, 38, 22, 'p'); tompok(31, 25, 38, 30, 'p'); tompok(33, 23, 38, 24, 'p');
  tompok(3, 3, 15, 6, 'k'); tompok(3, 10, 15, 13, 'k'); tompok(3, 7, 6, 9, 'k');
  tompok(25, 10, 38, 13, 'b'); tompok(25, 4, 30, 7, 'b'); tompok(36, 6, 38, 9, 'b');
  tompok(3, 17, 16, 18, 'a'); tompok(23, 17, 38, 18, 'a'); tompok(7, 14, 16, 14, 'a');
  // benda: {x,y (jubin kaki kiri), w, h, jenis}
  const letak = (jenis, x, y, w = 1, h = 1, o = {}) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) peta[y - j][x + i] = '#'; benda.push({ jenis, x, y, w, h, s: _r(), ...o }); };
  letak('rumah', 12, 20, 4, 2, { warna: '#2d8a80', bumbung: '#b5483f' }); lampu.push([14, 20.6, 3.4, '#ffb45a']);
  letak('kedai', 25, 20, 3, 2); lampu.push([26.5, 20.4, 3.6, '#ffd27a']);
  letak('rumah', 13, 28, 4, 2, { warna: '#8c5a8f', bumbung: '#4c5f8f' }); lampu.push([15, 28.6, 2.6, '#ffb45a']);
  letak('rumah', 24, 28, 4, 2, { warna: '#d08a4a', bumbung: '#6b7f4a' }); lampu.push([26, 28.6, 2.6, '#ffb45a']);
  letak('ara', 31, 4, 6, 2); lampu.push([34, 4.4, 3, '#ff4a62']);
  letak('perigi', 17, 26); letak('kuali', 22, 22); lampu.push([22.5, 22.3, 2.4, '#b06bff']);
  for (const [x, y] of [[18, 22], [21, 25], [18, 18], [21, 13], [11, 22], [29, 22], [18, 10], [28, 9 + 1]]) { if (J(x, y) !== '#') { letak('tiang', x, y); lampu.push([x + .5, y - .6, 3.1, '#ffc46b']); } }
  for (const [x, y] of [[4, 5], [6, 4], [8, 5], [10, 4], [12, 5], [14, 4], [5, 12], [7, 11], [9, 12], [11, 11], [13, 12]]) letak('nisan', x, y);
  for (const [x, y] of [[33, 20], [35, 22], [37, 20], [32, 27], [34, 29], [36, 27], [38, 29], [38, 25], [33, 25]]) letak('pisang', x, y);
  for (const [x, y] of [[26, 11], [28, 13], [30, 11], [32, 13], [34, 11], [36, 13], [38, 11], [25, 5], [27, 7], [29, 5], [38, 7], [30, 13], [36, 11]]) letak('buluh', x, y);
  for (const [x, y] of [[23, 19], [10, 27], [22, 27], [29, 26], [17, 20], [23, 13]]) letak('kelapa', x, y);
  // pagar kawasan hutan: satu pintu di (23,8) dan (23,9)
  for (let y = 2; y < 15; y++) if (y !== 8 && y !== 9 && peta[y][23] !== '#') letak('pagar', 23, y);
  letak('pintu', 23, 9, 1, 2);
  for (let y = 0; y < TK; y++) for (let x = 0; x < LK; x++) if (tepi(x, y) && peta[y][x] !== 'w' && (x % 2 === y % 2)) letak(_r() < .75 ? 'pokok' : 'kelapa', x, y); else if (tepi(x, y) && peta[y][x] !== 'w') peta[y][x] = '#';
  for (const [x, y] of [[22, 3], [17, 4], [17, 12], [22, 11], [28, 18], [12, 18], [6, 18], [36, 18], [22, 30], [11, 30], [29, 30]]) if (peta[y][x] === '.') letak('pokok', x, y);
  // ---- tambahan cerita dalam kampung ----
  for (const x of [19, 20]) peta[31][x] = '-';
  letak('pecah', 17, 29, 1, 1, { id: 'tempayan' }); letak('papan', 23, 25, 1, 1, { id: 'papan' }); letak('gapura', 8, 2, 2, 1, { id: 'gapura' });
  benda.find(b => b.jenis === 'rumah' && b.x === 13).id = 'rumahatuk'; benda.find(b => b.jenis === 'rumah' && b.x === 12).id = 'rumahwan'; benda.find(b => b.jenis === 'rumah' && b.x === 24).id = 'rumahkimi';
  // ---- wilayah lain, dilukis dengan aksara ----
  // # pokok, T tembok, n nisan, D dinding, huruf kecil lain ikut jubin. Angka dan huruf besar: benda dalam senarai.
  const tampal = (x0, y0, baris, B, luar) => baris.forEach((r, j) => [...r].forEach((a, i) => {
    const x = x0 + i, y = y0 + j, o = B[a]; if (o) { peta[y][x] = o.t || '.'; if (o.j) letak(o.j, x, y, 1, 1, { ...o.o }); if (o.l) lampu.push([x + .5, y - .1, ...o.l]); return; }
    if (a === '#') { if (luar && [-1, 0, 1].some(d => [-1, 0, 1].some(e => (baris[j + d]?.[i + e] ?? '#') !== '#'))) letak(_r() < .8 ? 'pokok' : 'kelapa', x, y); } else peta[y][x] = a;
  }));
  const J_ = { j: 'tiang', l: [3.4, '#ffc46b'] };
  tampal(56, 1, SAWAH, { J: J_, O: { j: 'sawahan', t: 's', o: { id: 'oo' } }, L: { j: 'limau', o: { id: 'limau' } }, G: { j: 'busut', o: { id: 'busut' } } }, true);
  benda.filter(b => b.id === 'oo').sort((a, b) => a.y - b.y || a.x - b.x).forEach((b, i) => b.id = 'oo' + (i + 1));
  letak('rumah', 73, 13, 4, 2, { warna: '#d08a4a', bumbung: '#4c5f8f', id: 'rumahsom' }); lampu.push([75, 13.6, 2.8, '#ffb45a']);
  tampal(90, 1, KDALAM, { J: J_, T: { j: 'tembok' }, n: { j: 'nisan', t: 'd' }, 1: { j: 'lentera', o: { id: 'lt1' } }, 2: { j: 'lentera', o: { id: 'lt2' } }, 3: { j: 'lentera', o: { id: 'lt3' } }, 4: { j: 'lentera', o: { id: 'lt4' } } }, true);
  lampu.push([101, 5, 4, '#7fd0a0'], [101, 25, 3, '#ffc46b']);
  letak('pintu2', PINTU2.x, PINTU2.y, 2, 1, { id: 'pintu2' });
  tampal(58, 37, RUMAH, { D: { j: 'dinding', t: 'f' }, P: { j: 'peti', t: 'f', o: { id: 'peti' } }, K: { j: 'tikar', t: 'f', o: { id: 'tikar' } }, S: { j: 'pantun', t: 'f', o: { id: 'pantun' } }, M: { j: 'meja', t: 'f', o: { id: 'meja' } }, 1: { j: 'pelita', t: 'f', o: { id: 'pl1' } }, 2: { j: 'pelita', t: 'f', o: { id: 'pl2' } }, 3: { j: 'pelita', t: 'f', o: { id: 'pl3' } }, 4: { j: 'pelita', t: 'f', o: { id: 'pl4' } } });
  lampu.push([63, 41, 6, '#a06a3a']);
  benda.sort((a, b) => a.y - b.y);
})();

// Orang dalam kampung. pasukan: cabaran lawan
orang.push(
  { id: 'wan', n: 'Tok Wan', x: 16, y: 21, baju: '#efe6d2', kain: '#7a3f5c', rambut: '#d9d4dc', songkok: 1 },
  { id: 'mat', n: 'Pak Mat', x: 26, y: 21, baju: '#e8a13c', kain: '#3f5f8a', rambut: '#231a2e' },
  { id: 'kimi', n: 'Kimi', x: 11, y: 24, baju: '#e5484d', kain: '#2f3a63', rambut: '#231a2e', duit: 40, pasukan: [['toyol', 5], ['pelesit', 6]] },
  { id: 'ros', n: 'Cikgu Ros', x: 31, y: 24, baju: '#c25b9a', kain: '#5b3f8a', rambut: '#8f5bb0', tudung: '#f1b6cf', duit: 70, pasukan: [['minyak', 8], ['pelesit', 8], ['langsuir', 9]] },
  { id: 'samad', n: 'Pawang Samad', x: 9, y: 4, baju: '#2b2440', kain: '#8c2f3f', rambut: '#9a93a8', songkok: 1, duit: 110, pasukan: [['jerangkung', 11], ['bolaapi', 11], ['penanggal', 12]] },
  { id: 'som', n: 'Mak Som', x: 78, y: 14, baju: '#4f9a8a', kain: '#a8503a', rambut: '#6a5460', tudung: '#ffd98a' },
  { id: 'leman', n: 'Pak Leman', x: 66, y: 10, baju: '#8a9a5a', kain: '#5a4a3a', rambut: '#cfcbd8', duit: 60, pasukan: [['orangorang', 9], ['lumpur', 9]] },
);
const PINTU = { x: 23, y: [8, 9] }, BOS = { x: 33, y: 5 };

// ---------- lukisan ----------
function lukisTanah() {
  const cv = document.createElement('canvas'); cv.width = LEBAR * JUBIN; cv.height = TINGGI * JUBIN;
  const c = cv.getContext('2d'), z = JUBIN;
  const warna = (x, y) => x > 22 && y < 15 ? '#2f6b57' : y < 15 ? '#4a7470' : x < 11 ? '#4f9460' : x > 30 ? '#3f8a5c' : '#4a9468';
  for (let y = 0; y < TINGGI; y++) for (let x = 0; x < LEBAR; x++) { c.fillStyle = warna(x, y); c.fillRect(x * z, y * z, z + 1, z + 1); }
  // tompok rumput
  for (let i = 0; i < 900; i++) { const x = _r() * cv.width, y = _r() * cv.height; c.fillStyle = _r() < .5 ? '#ffffff0d' : '#0000000f'; c.beginPath(); c.ellipse(x, y, 8 + _r() * 30, 5 + _r() * 14, 0, 0, 7); c.fill(); }
  // jubin sejenis bercantum; hanya bucu luar dibulatkan
  const lapis = (j, w, r, off = 0) => {
    c.fillStyle = w; const ada = (x, y) => j.includes(peta[y]?.[x] ?? (j.includes('w') ? 'w' : '#'));
    for (let y = 0; y < TINGGI; y++) for (let x = 0; x < LEBAR; x++) if (ada(x, y)) {
      const a = !ada(x, y - 1), b = !ada(x, y + 1), l = !ada(x - 1, y), k = !ada(x + 1, y), X = x * z - (l ? r : 0), Y = y * z - (a ? r : 0) + off;
      c.beginPath(); c.roundRect(X, Y, z + (l ? r : 0) + (k ? r : .5), z + (a ? r : 0) + (b ? r : .5), [a && l ? 16 : 0, a && k ? 16 : 0, b && k ? 16 : 0, b && l ? 16 : 0]); c.fill();
    }
  };
  lapis('-=', '#8a6a4a55', 5, 3); lapis('-', '#c79a6b', 1); 
  lapis('w', '#2c5a52', 7); lapis('w', '#1f6d8c', 1); 
  for (let i = 0; i < 90; i++) { const x = _r() * cv.width, y = (15.2 + _r() * 1.6) * z; c.fillStyle = '#7fd0dd40'; c.fillRect(x, y, 14 + _r() * 34, 2.5); }
  // jambatan
  for (let y = 14; y <= 17; y++) { c.fillStyle = '#8f5f41'; c.fillRect(19 * z, y * z, 2 * z, z); for (let i = 0; i < 3; i++) { c.fillStyle = '#b57f56'; c.fillRect(19 * z + 2, y * z + i * 16 + 1, 2 * z - 4, 13); } }
  c.fillStyle = '#6b4330'; c.fillRect(19 * z - 5, 14 * z - 6, 8, 4 * z); c.fillRect(21 * z - 3, 14 * z - 6, 8, 4 * z);
  // batu & bunga
  for (let i = 0; i < 420; i++) {
    const x = _r() * LEBAR, y = _r() * TINGGI, j = J(x | 0, y | 0);
    if (j === '-') { c.fillStyle = _r() < .5 ? '#a97d52' : '#dcb488'; c.beginPath(); c.ellipse(x * z, y * z, 3, 2, 0, 0, 7); c.fill(); }
    else if (j === '.') { c.strokeStyle = '#1f5a4866'; c.lineWidth = 2; c.beginPath(); c.moveTo(x * z - 4, y * z); c.lineTo(x * z - 6, y * z - 7); c.moveTo(x * z, y * z); c.lineTo(x * z, y * z - 9); c.moveTo(x * z + 4, y * z); c.lineTo(x * z + 6, y * z - 7); c.stroke(); if (_r() < .22) bulat(c, ['#ff6f91', '#fff0c9', '#ffd166'][i % 3], x * z, y * z - 10, 3.4); }
  }
  // alas rumput tinggi
  const alas = { l: '#3b7d4d', a: '#2f7a78', p: '#2f7350', k: '#3d6068', b: '#22594b' };
  for (const j in alas) lapis(j, alas[j], 3);
  return cv;
}
// Rumput tinggi satu jubin, dilukis semula setiap bingkai supaya kaki terlindung
const RUMPUT = { l: ['#79c46a', '#5aa659', '#b7d977'], a: ['#5bb39a', '#3f9486', '#a5dcb8'], p: ['#4fa866', '#3a8d59', '#7ec46d'], k: ['#6f9a9c', '#557f86', '#a5c0ba'], b: ['#3f8a63', '#2f7355', '#6db27a'] };
function lukisRumput(c, j, x, y, t) {
  const w = RUMPUT[j], X = x * JUBIN, Y = (y + 1) * JUBIN;
  for (let i = 0; i < 6; i++) {
    const n = (x * 7 + y * 13 + i * 5) % 11, a = X + 4 + i * 8, g = Math.sin(t * 1.6 + x * .8 + i) * 3, h = 20 + n * 1.7;
    c.fillStyle = w[i % 3]; c.beginPath(); c.moveTo(a - 4, Y - 1); c.quadraticCurveTo(a - 2, Y - h * .6, a + g, Y - h); c.quadraticCurveTo(a + 4, Y - h * .5, a + 5, Y - 1); c.fill();
  }
}
const LUKIS_BENDA = {
  rumah(c, b) {
    bulat(c, '#0b1c2440', 0, 2, 100, 14);
    for (const x of [-78, -28, 28, 74]) { c.fillStyle = '#4a2f2c'; c.fillRect(x, -26, 8, 28); }
    c.fillStyle = b.warna; c.fillRect(-88, -84, 176, 62); c.fillStyle = '#00000022'; for (let i = -88; i < 88; i += 14) c.fillRect(i, -84, 2, 62); c.fillStyle = '#6b4330'; c.fillRect(-92, -26, 184, 7);
    c.fillStyle = '#5a3428'; c.fillRect(-16, -72, 32, 47); c.fillStyle = '#ffcf7a'; c.fillRect(-12, -68, 24, 43); c.fillStyle = '#f0a04a'; c.fillRect(-1, -68, 2, 43);
    for (const x of [-68, 38]) { c.fillStyle = '#f7efe0'; c.fillRect(x, -70, 32, 28); c.fillStyle = '#ffdc8c'; c.fillRect(x + 3, -67, 26, 22); c.fillStyle = '#f7efe0'; c.fillRect(x + 14, -70, 3, 28); }
    isi(c, '#00000033', 'M-90,-84L90,-84L90,-76L-90,-76Z'); isi(c, b.bumbung, 'M-104,-80C-84,-92-70,-122-52,-140L52,-140C70,-122 84,-92 104,-80Z'); isi(c, '#ffffff22', 'M-104,-80C-84,-92-70,-122-52,-140L-30,-140C-50,-118-60,-92-74,-80Z');
    garis(c, '#00000026', 2, 'M-72,-104L72,-104M-86,-91L86,-91M-60,-122L60,-122'); garis(c, '#f7efe0', 4, 'M-52,-140L52,-140M-52,-140L-60,-152M52,-140L60,-152');
    c.fillStyle = '#a97650'; for (let i = 0; i < 3; i++) c.fillRect(-20 - i * 2, -22 + i * 8, 40 + i * 4, 6);
  },
  kedai(c) {
    bulat(c, '#0b1c2440', 0, 2, 76, 12); c.fillStyle = '#6b4330'; c.fillRect(-66, -92, 7, 92); c.fillRect(59, -92, 7, 92);
    c.fillStyle = '#ffd98a'; c.fillRect(-59, -86, 118, 50); c.fillStyle = '#8a4b3c'; c.fillRect(-59, -66, 118, 4);
    ['#e5484d', '#7fe0c3', '#ffb347', '#b79bff', '#5aa659', '#e5484d', '#7fc4e8'].forEach((w, i) => { c.fillStyle = w; c.beginPath(); c.roundRect(-52 + i * 15, -80, 10, 14, 3); c.fill(); });
    c.fillStyle = '#b5693f'; c.fillRect(-66, -38, 132, 36); c.fillStyle = '#d68a52'; c.fillRect(-70, -42, 140, 8);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff4e0' : '#e5484d'; c.beginPath(); c.moveTo(-60 + i * 15, -118); c.lineTo(-45 + i * 15, -118); c.lineTo(-52 + i * 18, -84); c.lineTo(-72 + i * 18, -84); c.fill(); c.beginPath(); c.arc(-62 + i * 18, -85, 9.5, 0, 3.15); c.fill(); }
    c.fillStyle = '#1f3d52'; c.beginPath(); c.roundRect(-40, -28, 80, 20, 4); c.fill(); c.fillStyle = '#ffe9b8'; c.font = '700 13px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.fillText('KEDAI MAT', 0, -13);
  },
  ara(c, b, t) {
    bulat(c, '#0b1c2466', 0, 2, 150, 18);
    for (const [x, y, r, w] of [[-90, -170, 74, '#1c3f3b'], [88, -166, 78, '#1c3f3b'], [0, -206, 92, '#245046'], [-56, -196, 54, '#2f6350'], [54, -216, 46, '#2f6350']]) bulat(c, w, x, y, r, r * .72);
    isi(c, '#4a3128', 'M-60,-160C-50,-100-64,-50-140,2L-96,-6L-78,6L-50,-6L-28,6L0,-4L28,6L50,-6L78,6L96,-6L140,2C64,-50 50,-100 60,-160Z'); isi(c, '#362320', 'M24,-160C34,-90 40,-40 50,-6L78,6L96,-6L140,2C64,-50 50,-100 60,-160Z');
    garis(c, '#6b4a3a', 4, 'M-44,-150C-36,-100-50,-60-84,-16M-104,-130L-104,-70M-120,-140L-118,-92M106,-128L108,-60M124,-138L122,-90M84,-120L82,-84');
    const g = .6 + Math.sin(t * 2) * .3; isi(c, '#170f1c', 'M-26,0C-34,-50-20,-84 0,-84C20,-84 34,-50 26,0Z'); bulat(c, `rgba(255,82,82,${g})`, -9, -48, 5, 4); bulat(c, `rgba(255,82,82,${g})`, 9, -48, 5, 4);
  },
  kuali(c, b, t) {
    bulat(c, '#0b1c2440', 0, 2, 28, 8); for (const [x, h] of [[-12, 12], [0, 17], [11, 11]]) { const f = Math.sin(t * 9 + x) * 3; isi(c, '#ff7a45', 'M0,0Z'); bulat(c, '#ff7a45', x, -5, 6, h * .6 + f * .5); bulat(c, '#ffd23f', x, -3, 3, h * .35); }
    isi(c, '#231c33', 'M-28,-34C-30,-10-14,-4 0,-4C14,-4 30,-10 28,-34Z'); isi(c, '#3d3355', 'M-26,-30C-26,-16-18,-9-10,-7C-18,-16-20,-24-19,-32Z'); bulat(c, '#3d3355', 0, -35, 31, 9); bulat(c, '#b06bff', 0, -35, 25, 6); bulat(c, '#dcb3ff', -8, -36, 7, 2);
    for (let i = 0; i < 4; i++) { const d = (t * .5 + i * .27) % 1; bulat(c, `rgba(196,140,255,${1 - d})`, -14 + i * 9 + Math.sin(t * 2 + i) * 3, -38 - d * 34, 4 - d * 2); }
  },
  perigi(c) { bulat(c, '#0b1c2440', 0, 2, 26, 8); c.fillStyle = '#8d93a3'; c.fillRect(-20, -20, 40, 20); bulat(c, '#8d93a3', 0, 0, 20, 7); bulat(c, '#b3b8c4', 0, -20, 20, 8); bulat(c, '#16303f', 0, -20, 14, 5); garis(c, '#6b4330', 4, 'M-18,-20L-18,-52M18,-20L18,-52M-22,-52L22,-52'); },
  tiang(c, b, t) { // jamung buluh
    bulat(c, '#0b1c2440', 0, 0, 9, 3); garis(c, '#e0b45c', 7, 'M0,0L0,-50'); garis(c, '#a87a35', 2, 'M-4,-14L4,-14M-4,-30L4,-30'); isi(c, '#c99643', 'M-8,-62L-5,-46L5,-46L8,-62Z');
    const f = Math.sin(t * 11 + b.s * 20) * 2; isi(c, '#ff7a45', 'M-7,-60C-9,-70-2,-74 0,-84C3,-74 9,-70 7,-60Z'); bulat(c, '#ffe27a', 0, -64 - f * .4, 3.4, 6 + f * .6); },
  nisan(c, b) { bulat(c, '#0b1c2440', 0, 0, 20, 6); isi(c, '#aeb9bf', 'M-9,0L-9,-22C-9,-34 9,-34 9,-22L9,0Z'); isi(c, '#83929c', 'M2,0L2,-30C6,-30 9,-27 9,-22L9,0Z'); bulat(c, '#5f8f78', -10, -2, 8, 5); },
  pisang(c, b, t) {
    const s = Math.sin(t + b.s * 9) * .04; bulat(c, '#0b1c2440', 0, 0, 24, 7); isi(c, '#9fbf6a', 'M-8,0C-6,-30-7,-50-4,-66L5,-66C7,-50 7,-30 9,0Z'); garis(c, '#7a9a4f', 2, 'M-2,-4L-1,-60');
    for (const [a, w] of [[-1.5, '#3f8f55'], [1.45, '#358049'], [-.85, '#57ad62'], [.8, '#4a9d59'], [-.1, '#69bf6b']]) pusing(c, 0, -64, a + s, () => { isi(c, w, 'M0,0C-18,-18-16,-52 0,-68C16,-52 18,-18 0,0Z'); garis(c, '#ffffff33', 2, 'M0,-4L0,-60'); });
    isi(c, '#ffd34f', 'M4,-62C16,-60 16,-46 10,-40C4,-44 2,-54 4,-62Z'); bulat(c, '#a03555', 10, -34, 5, 8);
  },
  buluh(c, b, t) {
    bulat(c, '#0b1c2440', 0, 0, 24, 7);
    for (const [x, a, h, w] of [[-12, -.14, 96, '#4f9a62'], [12, .12, 104, '#3f8757'], [0, -.02, 122, '#7cc074'], [6, .05, 86, '#5dab68']]) pusing(c, x, 0, a + Math.sin(t * .9 + b.s * 8 + x) * .02, () => { c.fillStyle = w; c.fillRect(-4, -h, 8, h); c.fillStyle = '#1f4f3f'; for (let i = 18; i < h; i += 22) c.fillRect(-5, -i, 10, 2.5); for (const s of [-1, 1]) for (const d of [0, 26]) { c.fillStyle = w; c.beginPath(); c.ellipse(s * 15, -h + 8 + d, 15, 4.5, s * .5, 0, 7); c.fill(); } });
  },
  kelapa(c, b, t) {
    bulat(c, '#0b1c2440', 0, 0, 22, 6); garis(c, '#8a6248', 9, 'M0,0C-4,-34 2,-70 10,-104'); garis(c, '#6b4330', 2, 'M-5,-14L4,-15M-5,-32L3,-33M-3,-50L5,-52M0,-68L8,-70M4,-86L11,-88');
    for (let i = 0; i < 7; i++) pusing(c, 10, -106, -2.2 + i * .73 + Math.sin(t * 1.1 + b.s * 9) * .04, () => isi(c, i % 2 ? '#3a8a5b' : '#57ab67', 'M0,0C10,-22 24,-40 8,-62C-2,-46-8,-20 0,0Z')); bulat(c, '#7a4a2f', 6, -101, 6); bulat(c, '#94603c', 14, -100, 6);
  },
  pokok(c, b) {
    bulat(c, '#0b1c2440', 0, 0, 30, 8); isi(c, '#5a3a33', 'M-7,0L-5,-34L6,-34L8,0Z');
    bulat(c, '#1f5a4a', 0, -56, 36, 34); bulat(c, '#2b7257', -8, -64, 28, 26); bulat(c, '#2b7257', 14, -52, 20, 18); bulat(c, '#3d8a63', -12, -72, 15, 12);
  },
  pagar(c) { garis(c, '#6b4b3a', 7, 'M0,2L0,-34'); garis(c, '#8a654c', 5, 'M0,-46L0,4M-7,-26L7,-26'); isi(c, '#8a654c', 'M-5,-44L0,-54L5,-44Z'); },
  pintu(c, b, t) { garis(c, '#6b4b3a', 9, 'M0,4L0,-104'); garis(c, '#a9764f', 6, 'M0,-6L0,-96'); garis(c, '#e5484d', 4, 'M-9,-30L9,-22M-9,-50L9,-42M-9,-70L9,-62'); isi(c, '#ffe9b8', 'M-9,-92L9,-92L9,-60L-9,-60Z'); garis(c, '#b3203f', 2.5, 'M-4,-86L4,-82M4,-86L-4,-80M0,-78L0,-66'); },
};

function lukisOrang(c, x, y, o, arah, langkah, t) {
  c.save(); c.translate(x, y); bulat(c, '#0b1c2455', 0, 0, 15, 5);
  const k = Math.sin(langkah * Math.PI * 2) * 5, b = Math.abs(k) * .4; if (arah === 'kiri') c.scale(-1, 1); const sisi = arah === 'kiri' || arah === 'kanan', blkg = arah === 'atas';
  garis(c, '#c98d66', 6, `M-5,-12L-5,${(-2 - Math.max(0, k)) | 0}M5,-12L5,${(-2 - Math.max(0, -k)) | 0}`);
  c.translate(0, -b); isi(c, o.kain, 'M-10,-24L10,-24L12,-6C4,-3-4,-3-12,-6Z'); isi(c, '#ffffff22', 'M-10,-20L10,-20L10,-18L-10,-18ZM-11,-12L11,-12L11,-10L-11,-10Z');
  isi(c, o.baju, 'M-11,-42C-13,-32-12,-24-11,-21L11,-21C12,-24 13,-32 11,-42Z'); garis(c, o.baju, 6, 'M-10,-38L-14,-26M10,-38L14,-26'); bulat(c, '#dba179', -14, -24, 3.4); bulat(c, '#dba179', 14, -24, 3.4);
  if (o.lampu) { c.fillStyle = '#3a2f45'; c.fillRect(13, -27, 8, 5); bulat(c, '#fff3c4', 22, -24.5, 3.5); }
  bulat(c, blkg ? o.rambut : '#e9b48c', 0, -52, 13, 13);
  if (o.tudung) { c.fillStyle = o.tudung; c.beginPath(); c.arc(0, -52, 15, 0, 7); c.fill(); isi(c, o.tudung, 'M-15,-52C-18,-36-10,-32 0,-32C10,-32 18,-36 15,-52Z'); if (!blkg) bulat(c, '#e9b48c', sisi ? 4 : 0, -51, 10, 10.5); }
  else isi(c, o.rambut, sisi ? 'M-13,-48C-16,-70 14,-72 13,-55C4,-60-2,-58-5,-52C-6,-46-10,-44-13,-48Z' : 'M-14,-50C-16,-72 16,-72 14,-50C10,-58 4,-60 0,-60C-4,-60-10,-58-14,-50Z');
  if (o.songkok) isi(c, '#1c1730', 'M-13,-58L-11,-71L11,-71L13,-58C6,-61-6,-61-13,-58Z');
  if (!blkg) for (const e of sisi ? [6] : [-5, 5]) bulat(c, '#231a2e', e, -51, 1.9, 2.6);
  c.restore();
}
