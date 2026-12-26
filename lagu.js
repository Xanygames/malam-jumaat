// Lagu asal 8-bit untuk Malam Jumaat. Semua digubah khas, tiada salinan lagu orang.
// t: ms satu langkah (8 langkah = 1 bar), k: nada asas (semiton dari A), s: tangga nada, g: gaya dram
// Bahagian [melodi 32 langkah, 4 kord]. Melodi: digit/huruf = darjah dalam tangga nada, - tahan, . senyap.
const TANGGA = {
  minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], harmonik: [0, 2, 3, 5, 7, 8, 11],
  phrygia: [0, 1, 3, 5, 7, 8, 10], hijaz: [0, 1, 4, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10],
};
const LAGU = {
  tema:    { n: 'Malam Jumaat', d: 'Lagu tema', t: 150, k: 0, s: 'harmonik', g: 'zapin', a: ['0-2-4-7-9--87-5-8-7-6-4-7---....', [0, 3, 4, 0]], b: ['9-7-5-7-b--a9-7-8-a-8-6-7---4---', [5, 2, 4, 0]] },
  kampung: { n: 'Lampu Pelita', d: 'Kampung', t: 170, k: 0, s: 'minor', g: 'zapin', a: ['0-2-4-325--54-2-1-3-6-5-4---2---', [0, 5, 6, 0]], b: ['7-5-7-8-9-7-4---8-6-3-1-0---....', [3, 0, 6, 0]] },
  warung:  { n: 'Kopi Kedai Mat', d: 'Kampung', t: 155, k: 3, s: 'mixo', g: 'zapin', a: ['4.4-2.4-5-3-0---6.6-5.3-4---2-1-', [0, 3, 6, 0]], b: ['7-5-3-5-7-9-7---8-6-4-6-7---4---', [3, 0, 4, 0]] },
  lalang:  { n: 'Lalang Bergoyang', d: 'Padang Lalang', t: 140, k: 2, s: 'dorian', g: 'lari', a: ['4-.24-7-6-.35-3-4-.24-7-8-6-4---', [0, 3, 0, 4]], b: ['9-7-9-b-a-8-6-8-9-7-5-7-4---2-0-', [2, 6, 5, 0]] },
  sungai:  { n: 'Arus Tebing', d: 'Tebing Sungai', t: 180, k: -2, s: 'dorian', g: 'alir', a: ['7---9-8-7---5---6---8-7-4-------', [0, 3, 6, 0]], b: ['5---7-9-b---9---8---6-8-7-------', [5, 2, 6, 0]] },
  pisang:  { n: 'Kebun Pisang', d: 'Kebun Pisang', t: 175, k: -1, s: 'harmonik', g: 'intai', a: ['0.2.4.2.5.4.3...6.4.6.8.7...4...', [0, 3, 4, 0]], b: ['9.7.5.7.a.8.7...8.6.4.6.7---....', [5, 3, 4, 0]] },
  kubur:   { n: 'Nisan Pudar', d: 'Kubur Lama', t: 215, k: -3, s: 'phrygia', g: 'senyap', a: ['4---2---5-----4-3---1---2-----0-', [0, 5, 1, 0]], b: ['7---8-7-5---3---6---4---2---....', [0, 3, 2, 0]] },
  buluh:   { n: 'Angin Hutan Buluh', d: 'Hutan Buluh', t: 165, k: 0, s: 'hijaz', g: 'intai', a: ['0-1-2-4-3-2-1---5-4-3-1-2---0---', [0, 1, 3, 0]], b: ['7-8-9-7-8-5-3---6-5-3-1-0---....', [0, 1, 6, 0]] },
  sawah:   { n: 'Orang-orang Menari', d: 'Sawah Hujung', t: 160, k: 5, s: 'dorian', g: 'zapin', a: ['4-6-7-6-4-2-3---5-4-2-0-1---2---', [0, 3, 6, 0]], b: ['7-9-8-7-6-4-5---4-6-5-3-2-1-0---', [3, 0, 6, 0]] },
  kdalam:  { n: 'Lentera Hijau', d: 'Kubur Dalam', t: 235, k: -5, s: 'harmonik', g: 'senyap', a: ['0---4---3-----2-1---4---0-----..', [0, 3, 4, 0]], b: ['7-----6-8---7---5---4-3-4---....', [5, 3, 4, 0]] },
  rumah:   { n: 'Kopi Sejuk', d: 'Rumah Atuk', t: 200, k: -2, s: 'phrygia', g: 'alir', a: ['7...4...5...3...4...1...2.......', [0, 1, 0, 6]], b: ['9...7...8...5...6...4...7---....', [3, 1, 6, 0]] },
  liar:    { n: 'Serbuan Hantu Liar', d: 'Lawan hantu liar', t: 118, k: 0, s: 'harmonik', g: 'hentak', a: ['7.76.479.7b9.75.5432.475678.86..', [0, 0, 5, 4]], b: ['9-979-b-a-8a5-3-8-684-6-7-7-7...', [0, 3, 4, 0]] },
  gelut:   { n: 'Gelut Tengah Malam', d: 'Lawan hantu liar', t: 122, k: 2, s: 'dorian', g: 'hentak', a: ['4.4.7.4.6.6.8.6.5.5.7.5.4-3-2-0-', [0, 6, 3, 0]], b: ['b-9-7-9-a-8-5-8-9-7-5-7-8-6-4-1-', [0, 3, 5, 4]] },
  cabar:   { n: 'Budak Kampung', d: 'Lawan orang', t: 125, k: 3, s: 'mixo', g: 'lari', a: ['4-4-7-9-8-6-3-6-7-5-7-a-9-7-4---', [0, 6, 3, 0]], b: ['5-7-a-7-9-b-9-7-6-8-a-8-7---7...', [3, 0, 6, 0]] },
  bos:     { n: 'Akar Puaka Rimba', d: 'Lawan bos', t: 108, k: -5, s: 'hijaz', g: 'gegar', a: ['7.7.8.7.b.b.a.8.7.7.8.7.5-4-3-1-', [0, 0, 0, 1]], b: ['e-c-b-9-a-8-5-8-b-9-7-9-8-5-3-1-', [0, 1, 0, 1]] },
  perigi:  { n: 'Turun Perigi', d: 'Perigi Malam', t: 130, k: -2, s: 'harmonik', g: 'hentak', a: ['0-4-7-4-3-5-7-a-4-6-8-6-7-4-2-0-', [0, 3, 4, 0]], b: ['9-c-b-9-a-7-5-3-8-6-4-6-7---....', [5, 3, 4, 0]] },
};
// Lagu ikut keadaan. Kalau lebih daripada satu, dia bergilir selepas setiap pusingan.
const IKUT = { kampung: ['kampung', 'tema', 'warung'], l: ['lalang'], a: ['sungai'], p: ['pisang'], k: ['kubur'], b: ['buluh'], s: ['sawah'], d: ['kdalam'], sawah: ['sawah'], kdalam: ['kdalam'], rumah: ['rumah'], cerita: ['bos'], liar: ['liar', 'gelut'], latih: ['cabar'], cabar: ['cabar'], bos: ['bos'], gelombang: ['perigi'] };
const BENTUK = 'aaba';
// Pukulan: k gendang rendah, s ketak, h desis; satu aksara satu langkah
const DRAM = {
  zapin: ['k..kk.k.', '..s...s.', 'h.h.h.hh'], lari: ['k...k...', '..s...s.', 'hhh.hhh.'], alir: ['k.......', '......s.', '..h...h.'], intai: ['k..k....', '....s...', 'h...h..h'],
  senyap: ['k.......', '........', '....h...'], hentak: ['k..k..k.', '..s...s.', 'hhhhhhhh'], gegar: ['k.kkk.kk', '..s..s.s', 'hhhhhhhh'],
};
const darjah = c => c >= '0' && c <= '9' ? +c : c.charCodeAt(0) - 87;
const nadaS = (l, d) => { const s = TANGGA[l.s]; return l.k + s[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7); };
// Not pada langkah i (0..127): senarai [suara, semiton, panjang dalam langkah]
function notLagu(l, i) {
  const bh = BENTUK[(i / 32 | 0) % 4], [mel, kord] = l[bh], j = i % 32, akar = kord[j / 8 | 0], b = j % 8, o = [], c = mel[j];
  if (c !== '-' && c !== '.') { let n = 1; while (j + n < 32 && mel[j + n] === '-') n++; o.push(['m', nadaS(l, darjah(c)), n]); }
  const r = akar > 3 ? akar - 7 : akar, lj = ['hentak', 'gegar', 'lari'].includes(l.g);
  if (lj ? b % 2 === 0 : b === 0 || b === 3 || b === 6) o.push(['b', nadaS(l, r + (b === 6 ? 4 : 0)) - 24, lj ? 1.6 : 2.4]);
  if (l.g !== 'senyap' || b % 2 === 0) o.push(['p', nadaS(l, r + [0, 2, 4, 7, 4, 2, 4, 2][b]), .9]);
  const D = DRAM[l.g]; if (D[0][b] !== '.') o.push(['k', 0, 1]); if (D[1][b] !== '.' || (i % 32 > 29 && lj)) o.push(['s', 0, 1]); if (D[2][b] !== '.') o.push(['h', 0, 1]);
  return o;
}
