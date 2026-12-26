// Bekas untuk kurung hantu. Kunci 'balang' guna G.balang (simpanan lama), yang lain dalam G.bekas.
// g(m, L) pulangkan ganda ruang hijau; v ganda laju garis putih; pasti = terus dapat; d fungsi yang ditunjuk kepada pemain
const BEKAS = {
  balang:   { n: 'Balang Kaca', rm: 15, d: 'Biasa. Sesuai untuk semua hantu.', kisah: 'Kaca tebal, tak pecah kalau toyol tendang.', g: () => 1 },
  kicap:    { n: 'Botol Kicap', rm: 8, d: 'Murah. Ruang hijau besar untuk gred D, kecil untuk gred B ke atas.', kisah: 'Dah basuh, tapi bau kicap ada lagi.', g: m => ({ D: 1.4, C: .9 }[spesis(m.id).g] || .6) },
  buluh:    { n: 'Tabung Buluh', rm: 25, d: 'Ruang hijau 1.6 kali besar untuk elemen Bayang dan Angin.', kisah: 'Seruas buluh bersumbat daun. Cara orang lama simpan bajang.', g: m => ['bayang', 'angin'].includes(spesis(m.id).e) ? 1.6 : .8 },
  sayong:   { n: 'Labu Sayong', rm: 35, d: 'Garis putih bergerak separuh laju, jadi senang tepat.', kisah: 'Labu tanah yang buat air sentiasa sejuk. Hantu pun jadi tenang.', g: () => 1, v: .5 },
  buli:     { n: 'Buli-buli', rm: 45, d: 'Ruang hijau 1.8 kali besar kalau hantu tengah kena kesan elemen.', kisah: 'Botol bulat leher sempit. Dalam cerita lama, polong tinggal dalam ni.', g: (m, l) => l && l.B.ks ? 1.8 : .9 },
  tempayan: { n: 'Tempayan Lama', rm: 0, d: 'Pasti dapat, kecuali bos. Tak dijual.', kisah: 'Serpihan tempayan di pokok ara yang Tok Wan cantum balik.', g: () => 1.8, pasti: 1 },
};
// Ikon 12x12: aksara ialah warna dalam WARNA_B
const WARNA_B = { k: '#0b0718', c: '#9fe3ee', p: '#f2fbff', m: '#dc3a48', h: '#5b2a18', H: '#8a4a26', b: '#7fae4a', B: '#4f7a32', l: '#3f9a4a', t: '#6d5866', T: '#b39aa8', u: '#7a4dd0', U: '#b58cff', o: '#b8683a', O: '#e0935a', y: '#ffc53d' };
const IKON_B = {
  balang: ['............', '...mmmmmm...', '...mmmmmm...', '..kcccccck..', '..kpccccck..', '..kpccccck..', '..kpccccck..', '..kcccccck..', '..kcccccck..', '..kcccccck..', '...kkkkkk...', '............'],
  kicap: ['.....mm.....', '.....mm.....', '.....hh.....', '.....hh.....', '....hHhh....', '...hHhhhh...', '...hHhhhh...', '...yyyyyy...', '...ymmmmy...', '...yyyyyy...', '...hHhhhh...', '...hhhhhh...'],
  buluh: ['....l..l....', '...llllll...', '....llll....', '...BbbbbB...', '...BbbbbB...', '...BBBBBB...', '...BbbbbB...', '...BbbbbB...', '...BbbbbB...', '...BBBBBB...', '...BbbbbB...', '...BBBBBB...'],
  sayong: ['....TTTT....', '.....tt.....', '.....tT.....', '....ttTt....', '....tTtt....', '.....tt.....', '...ttTttt...', '..ttTttttt..', '..tTtttttt..', '..tttttttt..', '...tttttt...', '....tttt....'],
  buli: ['.....yy.....', '.....uu.....', '.....uu.....', '....uuuu....', '...uUuuuu...', '..uUUuuuuu..', '..uUuuuuuu..', '..uuuuuuuu..', '..uuuuuuuu..', '...uuuuuu...', '....uuuu....', '............'],
  tempayan: ['...yyyyyy...', '..oOoooooo..', '...kkkkkk...', '..oOoooooo..', '.oOOoooooko.', '.oOoooookoo.', '.yyyyyyyyyy.', '.oOoookoooo.', '.oooooookoo.', '..oooooooo..', '...oooooo...', '....oooo....'],
};
const ikonB = k => `<svg class="ib" viewBox="0 0 12 12" aria-hidden="true">${IKON_B[k].map((b, y) => [...b].map((c, x) => WARNA_B[c] ? `<path fill="${WARNA_B[c]}" d="M${x} ${y}h1.03v1.03h-1.03z"/>` : '').join('')).join('')}</svg>`;
