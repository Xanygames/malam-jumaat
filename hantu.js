// Data dan lukisan semua hantu. Setiap hantu dilukis dalam kotak x -80..80, y -170..0 (kaki di y=0).
// Setiap elemen kuat lawan elemen selepasnya: air, api, angin, bayang, tanah, balik ke air.
const ELEMEN = {
  air:    { nama: 'Air',    warna: '#5cc8ff', kuat: 'api' },
  api:    { nama: 'Api',    warna: '#ff7a45', kuat: 'angin' },
  angin:  { nama: 'Angin',  warna: '#7fe0b8', kuat: 'bayang' },
  bayang: { nama: 'Bayang', warna: '#c39bff', kuat: 'tanah' },
  tanah:  { nama: 'Tanah',  warna: '#e0aa62', kuat: 'air' },
};
const gandaan = (serang, tahan) => ELEMEN[serang].kuat === tahan ? 1.6 : ELEMEN[tahan].kuat === serang ? .6 : 1;

// n nama, e elemen, k kuasa, cd pusingan rehat, fx kesan tambahan, d keterangan
const JURUS = {
  lompat:  { n: 'Lompat Hentak',   e: 'tanah',  k: 40 },
  gulung:  { n: 'Gulung Ketat',    e: 'tanah',  k: 0,  cd: 3, fx: 'kebal', d: 'Tahan lebih kuat' },
  runtuh:  { n: 'Tanah Runtuh',    e: 'tanah',  k: 72, cd: 2 },
  tulang:  { n: 'Baling Tulang',   e: 'tanah',  k: 42 },
  galah:   { n: 'Sebat Galah',     e: 'tanah',  k: 46 },
  akar:    { n: 'Akar Menjalar',   e: 'tanah',  k: 48 },
  hentam:  { n: 'Hentaman Rimba',  e: 'tanah',  k: 76, cd: 2 },
  bara:    { n: 'Ludah Bara',      e: 'api',    k: 42 },
  jurai:   { n: 'Jurai Menyala',   e: 'api',    k: 74, cd: 2 },
  minyak:  { n: 'Minyak Panas',    e: 'api',    k: 44 },
  licin:   { n: 'Badan Licin',     e: 'api',    k: 0,  cd: 3, fx: 'kebal', d: 'Tahan lebih kuat' },
  terkam:  { n: 'Terkam Malam',    e: 'api',    k: 52 },
  ngaum:   { n: 'Ngauman',         e: 'api',    k: 22, cd: 2, fx: 'takut', d: 'Buat lawan takut' },
  hilai:   { n: 'Hilai Maut',      e: 'angin',  k: 24, cd: 2, fx: 'takut', d: 'Buat lawan takut' },
  cakar:   { n: 'Cakar Kuku',      e: 'angin',  k: 42 },
  ribut:   { n: 'Ribut Rambut',    e: 'angin',  k: 72, cd: 2 },
  kepak:   { n: 'Kepak Laju',      e: 'angin',  k: 40 },
  kemboja: { n: 'Bau Kemboja',     e: 'angin',  k: 0,  cd: 3, fx: 'pulih', d: 'Pulih tenaga' },
  curi:    { n: 'Curi Semangat',   e: 'bayang', k: 32, cd: 1, fx: 'sedut', d: 'Sedut tenaga' },
  cubit:   { n: 'Cubit Senyap',    e: 'bayang', k: 40 },
  jeling:  { n: 'Jeling Kosong',   e: 'bayang', k: 52, cd: 1 },
  gelap:   { n: 'Telan Cahaya',    e: 'bayang', k: 74, cd: 2 },
  gigit:   { n: 'Gigit Gelap',     e: 'bayang', k: 44 },
  jampi:   { n: 'Jampi Serapah',   e: 'bayang', k: 26, cd: 2, fx: 'takut', d: 'Buat lawan takut' },
  percik:  { n: 'Percik Sejuk',    e: 'air',    k: 42 },
  tarik:   { n: 'Tarik Ke Dasar',  e: 'air',    k: 70, cd: 2 },
};

// g gred, u nama kuasa muktamad, h bahagian nama untuk hibrid [depan, belakang],
// kpl kedudukan kepala [x, y, lebar], jurus [tahap, id]
const HANTU = {
  puaka:     { n: 'Puaka Rimba', g: 'S', e: 'tanah', hp: 98, atk: 76, def: 74, laju: 46, u: 'Rimba Bangkit', h: ['Puaka', 'rimba'], kpl: [0, -112, 66], jurus: [[1,'akar'],[1,'curi'],[1,'hentam'],[12,'gulung']],
    kisah: 'Penunggu pokok paling tua dalam hutan. Bila dia marah, akar satu rimba ikut bangun.' },
  harimau:   { n: 'Harimau Jadian', g: 'S', e: 'api', hp: 78, atk: 78, def: 56, laju: 68, u: 'Terkaman Belang', h: ['Hari', 'dian'], kpl: [0, -120, 86], jurus: [[1,'terkam'],[1,'ngaum'],[8,'gigit'],[11,'jurai']],
    kisah: 'Siang jadi orang, malam jadi harimau. Tandanya: tak ada lurah di bawah hidung.' },
  penanggal: { n: 'Penanggal', g: 'A', e: 'api', hp: 56, atk: 72, def: 46, laju: 68, u: 'Hujan Bara', h: ['Penang', 'nanggal'], kpl: [0, -116, 88], jurus: [[1,'bara'],[4,'curi'],[6,'jurai'],[9,'hilai']],
    kisah: 'Kepala yang terbang tinggalkan badan. Orang letak daun mengkuang berduri di bawah rumah supaya dia tersangkut.' },
  langsuir:  { n: 'Langsuir', g: 'A', e: 'angin', hp: 62, atk: 66, def: 54, laju: 66, u: 'Sayap Malam', h: ['Lang', 'suir'], kpl: [0, -126, 58], jurus: [[1,'cakar'],[3,'hilai'],[6,'ribut'],[9,'curi']],
    kisah: 'Rambutnya panjang sampai ke kaki. Ada yang kata dia boleh bertukar jadi burung hantu.' },
  raya:      { n: 'Hantu Raya', g: 'A', e: 'bayang', hp: 80, atk: 66, def: 62, laju: 46, u: 'Gelap Gulita', h: ['Raya', 'raya'], kpl: [0, -116, 88], jurus: [[1,'gigit'],[1,'jeling'],[8,'runtuh'],[10,'gelap']],
    kisah: 'Boleh menyerupai tuannya sendiri. Bila tuannya dah tiada, dia berkeliaran cari tuan baru.' },
  air:       { n: 'Hantu Air', g: 'B', e: 'air', hp: 66, atk: 60, def: 54, laju: 52, u: 'Pusaran Lubuk', h: ['Air', 'ayer'], kpl: [0, -122, 62], jurus: [[1,'percik'],[3,'curi'],[6,'tarik'],[9,'hilai']],
    kisah: 'Menunggu di lubuk yang tenang. Kalau air tiba-tiba sejuk, naik ke tebing cepat.' },
  nenek:     { n: 'Nenek Kebayan', g: 'B', e: 'bayang', hp: 60, atk: 64, def: 56, laju: 40, u: 'Sumpahan Lama', h: ['Neneka', 'bayan'], kpl: [-14, -104, 54], jurus: [[1,'cubit'],[1,'jampi'],[6,'kemboja'],[9,'gelap']],
    kisah: 'Nenek bongkok yang tinggal seorang di hujung hutan. Semua orang takut, tapi semua orang datang minta tolong.' },
  pontianak: { n: 'Pontianak', g: 'B', e: 'angin', hp: 60, atk: 66, def: 48, laju: 64, u: 'Jeritan Tengah Malam', h: ['Ponti', 'tianak'], kpl: [0, -128, 60], jurus: [[1,'cakar'],[3,'hilai'],[6,'kemboja'],[9,'ribut']],
    kisah: 'Tinggal di pokok pisang. Mula-mula bau wangi bunga kemboja, lepas tu baru dengar dia ketawa.' },
  galah:     { n: 'Hantu Galah', g: 'C', e: 'tanah', hp: 68, atk: 56, def: 50, laju: 28, u: 'Langkah Gergasi', h: ['Gala', 'galah'], kpl: [0, -157, 40], jurus: [[1,'galah'],[4,'jeling'],[7,'runtuh'],[10,'gulung']],
    kisah: 'Tingginya melepasi rumpun buluh. Orang tua pesan: jangan mendongak, patahkan ranting dan jalan terus.' },
  bajang:    { n: 'Bajang', g: 'C', e: 'bayang', hp: 52, atk: 58, def: 46, laju: 64, u: 'Seribu Cakaran', h: ['Baja', 'jang'], kpl: [46, -102, 64], jurus: [[1,'gigit'],[4,'kepak'],[7,'jeling'],[10,'gelap']],
    kisah: 'Berupa musang. Dulu orang simpan dia dalam tabung buluh.' },
  pelesit:   { n: 'Pelesit', g: 'C', e: 'angin', hp: 46, atk: 54, def: 44, laju: 74, u: 'Serbuan Belalang', h: ['Pele', 'lesit'], kpl: [48, -80, 50], jurus: [[1,'kepak'],[4,'gigit'],[7,'hilai'],[10,'ribut']],
    kisah: 'Berupa belalang. Kalau dengar bunyi cengkerik yang pelik dekat tingkap, mungkin itu dia.' },
  jerangkung:{ n: 'Jerangkung', g: 'C', e: 'tanah', hp: 50, atk: 60, def: 46, laju: 52, u: 'Hujan Tulang', h: ['Jerang', 'rangkung'], kpl: [0, -132, 60], jurus: [[1,'tulang'],[4,'hilai'],[7,'runtuh'],[10,'jeling']],
    kisah: 'Rangka yang berjalan malam. Bunyi tulangnya berlaga sampai dulu sebelum tuannya.' },
  pocong:    { n: 'Pocong', g: 'C', e: 'tanah', hp: 68, atk: 52, def: 62, laju: 38, u: 'Hempap Dari Langit', h: ['Poco', 'cong'], kpl: [0, -108, 64], jurus: [[1,'lompat'],[1,'gulung'],[6,'runtuh'],[9,'jeling']],
    kisah: 'Hantu berbalut kain putih yang terikat di hujung. Dia melompat sebab kakinya tak boleh melangkah.' },
  minyak:    { n: 'Orang Minyak', g: 'C', e: 'api', hp: 56, atk: 54, def: 52, laju: 58, u: 'Banjir Minyak', h: ['Minya', 'nyak'], kpl: [0, -134, 54], jurus: [[1,'minyak'],[3,'licin'],[7,'curi'],[10,'jurai']],
    kisah: 'Badannya hitam berkilat disapu minyak. Dah pegang pun, dia terlepas balik.' },
  toyol:     { n: 'Toyol', g: 'D', e: 'bayang', hp: 48, atk: 52, def: 42, laju: 70, u: 'Serbuan Lima Toyol', h: ['Toyo', 'yol'], kpl: [0, -106, 94], jurus: [[1,'cubit'],[1,'curi'],[6,'jeling'],[9,'gelap']],
    kisah: 'Budak kecil yang disuruh tuannya mencuri duit. Tabur guli, terus dia lupa kerja.' },
  jembalang: { n: 'Jembalang', g: 'D', e: 'tanah', hp: 54, atk: 48, def: 54, laju: 32, u: 'Bumi Terbelah', h: ['Jemba', 'balang'], kpl: [0, -72, 70], jurus: [[1,'akar'],[4,'gigit'],[6,'gulung'],[9,'runtuh']],
    kisah: 'Penunggu tanah. Orang dulu minta izin dia sebelum buka kebun baru.' },
  // ---- hantu baru, Bab 1 hingga 3 ----
  mambang:   { n: 'Mambang Kuning', g: 'B', e: 'api', hp: 58, atk: 68, def: 48, laju: 62, u: 'Senja Terbakar', h: ['Mam', 'bang'], kpl: [0, -116, 62], jurus: [[1,'bara'],[1,'kepak'],[8,'jurai'],[11,'curi']],
    kisah: 'Penghuni langit senja yang kuning. Sebab dia lah orang tua suruh budak masuk rumah bila matahari jatuh.' },
  polong:    { n: 'Polong', g: 'B', e: 'air', hp: 54, atk: 70, def: 46, laju: 66, u: 'Titis Merah', h: ['Pol', 'long'], kpl: [0, -116, 74], jurus: [[1,'percik'],[1,'curi'],[8,'cubit'],[11,'tarik']],
    kisah: 'Tinggal dalam botol bulat leher sempit. Pelesit selalu jalan dulu, dia menyusul di belakang.' },
  bangkit:   { n: 'Hantu Bangkit', g: 'B', e: 'bayang', hp: 74, atk: 64, def: 60, laju: 34, u: 'Bangun Serentak', h: ['Bang', 'kit'], kpl: [0, -118, 60], jurus: [[1,'cubit'],[1,'galah'],[8,'jeling'],[12,'gelap']],
    kisah: 'Yang tak sempat tidur lena. Dia bergolek dulu, baru berdiri.' },
  bolaapi:   { n: 'Bola Api', g: 'C', e: 'api', hp: 44, atk: 62, def: 40, laju: 72, u: 'Letup Tengah Malam', h: ['Bola', 'api'], kpl: [0, -84, 84], jurus: [[1,'bara'],[4,'ribut'],[8,'jeling'],[10,'jurai']],
    kisah: 'Cahaya bulat yang melayang atas kubur. Nelayan pun ikut lampu dia, lepas tu sesat sampai subuh.' },
  lumpur:    { n: 'Hantu Lumpur', g: 'C', e: 'air', hp: 72, atk: 50, def: 60, laju: 34, u: 'Selut Menelan', h: ['Lum', 'pur'], kpl: [0, -78, 84], jurus: [[1,'percik'],[4,'akar'],[7,'gulung'],[10,'tarik']],
    kisah: 'Duduk dalam selut sawah. Kasut yang hilang sebelah selalunya ada dalam perut dia.' },
  orangorang:{ n: 'Orang-orang', g: 'D', e: 'angin', hp: 52, atk: 50, def: 50, laju: 44, u: 'Tiupan Jerami', h: ['Orang', 'orang'], kpl: [0, -122, 66], jurus: [[1,'kepak'],[4,'cubit'],[7,'hilai'],[10,'ribut']],
    kisah: 'Dibuat untuk halau burung. Lama-lama dia bosan berdiri, jadi dia mula berjalan.' },
  // ---- bentuk naik taraf ----
  pocongtua: { n: 'Pocong Tua', g: 'B', e: 'tanah', dari: 'pocong', hp: 82, atk: 62, def: 74, laju: 36, u: 'Tujuh Ikatan', h: ['Pocot', 'tua'], kpl: [0, -108, 64], jurus: [[1,'lompat'],[1,'gulung'],[6,'runtuh'],[9,'jeling'],[16,'hentam']],
    kisah: 'Empat puluh tahun tak ada orang buka ikatan dia. Sebab tu dia garang.' },
  bajangsenja:{ n: 'Bajang Senja', g: 'B', e: 'bayang', dari: 'bajang', hp: 62, atk: 72, def: 52, laju: 74, u: 'Cakar Tujuh Bayang', h: ['Bajas', 'senja'], kpl: [46, -102, 64], jurus: [[1,'gigit'],[4,'kepak'],[7,'jeling'],[10,'gelap'],[16,'jampi']],
    kisah: 'Tabung buluh dah tak muat. Ekornya sekarang ada dua hala tuju sendiri.' },
  minyakapi: { n: 'Minyak Menyala', g: 'B', e: 'api', dari: 'minyak', hp: 68, atk: 68, def: 60, laju: 62, u: 'Kampung Terbakar', h: ['Bara', 'nyala'], kpl: [0, -134, 54], jurus: [[1,'minyak'],[3,'licin'],[7,'curi'],[10,'jurai'],[16,'ngaum']],
    kisah: 'Dah licin, terbakar pula. Memang tak ada siapa nak pegang.' },
  toyolraja: { n: 'Raja Toyol', g: 'C', e: 'bayang', dari: 'toyol', hp: 60, atk: 62, def: 54, laju: 76, u: 'Angkatan Toyol', h: ['Raja', 'rajol'], kpl: [0, -106, 94], jurus: [[1,'cubit'],[1,'curi'],[6,'jeling'],[9,'gelap'],[14,'jampi']],
    kisah: 'Kerja dia sekarang cuma duduk. Toyol lain yang mencuri, dia yang kira duit.' },
  busut:     { n: 'Jembalang Busut', g: 'C', e: 'tanah', dari: 'jembalang', hp: 70, atk: 58, def: 68, laju: 34, u: 'Busut Meletup', h: ['Busu', 'busut'], kpl: [0, -72, 70], jurus: [[1,'akar'],[4,'gigit'],[6,'gulung'],[9,'runtuh'],[14,'hentam']],
    kisah: 'Jembalang yang dah ada rumah sendiri. Jangan langgar busut dia.' },
  panglima:  { n: 'Panglima Jerangkung', g: 'B', e: 'tanah', dari: 'jerangkung', hp: 64, atk: 74, def: 58, laju: 56, u: 'Barisan Tulang', h: ['Pang', 'lima'], kpl: [0, -132, 60], jurus: [[1,'tulang'],[4,'hilai'],[7,'runtuh'],[10,'jeling'],[16,'hentam']],
    kisah: 'Dulu dia ketua pasukan. Pasukan dia semua dah reput, dia seorang masih berbaris.' },
  pelesitjelma:{ n: 'Pelesit Jelmaan', g: 'B', e: 'angin', dari: 'pelesit', hp: 58, atk: 66, def: 54, laju: 82, u: 'Sejuta Kepak', h: ['Pelek', 'jelma'], kpl: [48, -80, 50], jurus: [[1,'kepak'],[4,'gigit'],[7,'hilai'],[10,'ribut'],[16,'jampi']],
    kisah: 'Bila dia kepak sayap, satu kampung ingat ada helikopter.' },
};
// Naik bentuk: [bentuk baru, tahap]
const NAIK = { toyol: ['toyolraja', 12], jembalang: ['busut', 12], pocong: ['pocongtua', 14], bajang: ['bajangsenja', 14], minyak: ['minyakapi', 14], pelesit: ['pelesitjelma', 14], jerangkung: ['panglima', 14] };
const LEGENDA = ['puaka', 'raya', 'harimau']; // hanya melalui cerita
// Kesan yang muncul sebelum hantu jarang keluar
const KESAN_J = { mambang: 'Langit kuning semacam. Bulu roma kau tegak.', air: 'Air tiba-tiba sejuk. Ada gelembung di tebing.', pontianak: 'Bau bunga kemboja, wangi sangat.', langsuir: 'Ada bunyi burung hantu, tapi tak ada burung.', polong: 'Cengkerik senyap serentak. Bau besi.', bangkit: 'Tanah di depan kau bergerak sikit.', penanggal: 'Bau cuka. Ada yang melayang rendah.', nenek: 'Bunyi tongkat ketuk tanah. Tok. Tok.' };
const SENARAI = Object.keys(HANTU);
const GRED = { S: '#ffc53d', A: '#ff5a5f', B: '#b06bff', C: '#4d9dff', D: '#7fb086' };
const KADAR = { S: 1.5, A: 1.25, B: 1.1, C: 1, D: .9 }; // makin tinggi gred, makin susah tutup balang

// Kunci 'pontianak+toyol' ialah hibrid: badan yang pertama, kepala yang kedua.
const _s = {};
function spesis(id) {
  if (HANTU[id]) return HANTU[id];
  if (_s[id]) return _s[id];
  const [b, k] = id.split('+').map(x => HANTU[x]), p = q => Math.round((b[q] + k[q]) / 2 * 1.12);
  return _s[id] = { n: b.h[0] + k.h[1], g: 'SABCD'.indexOf(b.g) < 'SABCD'.indexOf(k.g) ? b.g : k.g, e: b.e, hibrid: true, hp: p('hp'), atk: p('atk'), def: p('def'), laju: p('laju'), u: b.u, u2: k.u, eu2: k.e,
    jurus: [b.jurus[0], [1, k.jurus[0][1] === b.jurus[0][1] ? k.jurus[1][1] : k.jurus[0][1]], ...[b.jurus[2], k.jurus[3]].map(([t, j]) => [t, j])].filter((j, i, a) => a.findIndex(q => q[1] === j[1]) === i),
    kisah: `Hibrid dari Kuali Hitam: badan ${b.n}, kepala ${k.n}.` };
}

const _p = new Map();
const jalur = d => { let p = _p.get(d); if (!p) _p.set(d, p = new Path2D(d)); return p; };
let _tukar = null; const wn = w => (_tukar && _tukar[w]) || w; // tukar warna untuk bentuk naik taraf
const isi = (c, w, d) => { c.fillStyle = wn(w); c.fill(jalur(d)); };
const garis = (c, w, t, d) => { c.strokeStyle = wn(w); c.lineWidth = t; c.lineCap = c.lineJoin = 'round'; c.stroke(jalur(d)); };
const bulat = (c, w, x, y, rx, ry = rx) => { c.fillStyle = wn(w); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
const pusing = (c, x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); f(); c.restore(); };
const mata = (c, x, y, r, w, pupil = '#1a1024', kelip = false) => {
  if (kelip) { c.strokeStyle = w; c.lineWidth = 3; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.stroke(); return; }
  bulat(c, w, x, y, r, r * 1.1); bulat(c, pupil, x + r * .1, y + r * .1, r * .48, r * .6); bulat(c, '#fff', x - r * .3, y - r * .35, r * .22);
};

const LUKIS = {
  pocong(c, t, k, b) {
    const h = Math.abs(Math.sin(t * 3)) * 9;
    c.translate(0, -h);
    if (b !== 2) {
    isi(c, '#f4eddc', 'M-30,-4C-46,-50-50,-104-34,-130C-22,-148 22,-148 34,-130C50,-104 46,-50 30,-4C18,4-18,4-30,-4Z');
    isi(c, '#cfc3cf', 'M14,-141C30,-138 48,-112 45,-80C43,-50 38,-26 30,-4C22,1 10,2 2,2C24,-34 34,-90 14,-141Z');
    garis(c, '#b9a9bb', 2.5, 'M-38,-60C-20,-48 10,-46 34,-56M-34,-34C-14,-24 12,-24 30,-32M-20,-70C-8,-62 6,-62 16,-66');
    garis(c, '#a5644e', 6, 'M-43,-74C-18,-62 20,-62 43,-74M-32,-15C-12,-6 14,-6 33,-15');
    garis(c, '#a5644e', 4, 'M8,-65L18,-50M8,-65L2,-49');
    }
    if (b === 1) return;
    if (b === 2) bulat(c, '#f4eddc', 0, -110, 37, 38);
    isi(c, '#f4eddc', 'M-10,-138C-30,-160-20,-172-2,-160C12,-174 30,-164 11,-138Z');
    garis(c, '#a5644e', 6, 'M-14,-139C-4,-135 6,-135 14,-139');
    bulat(c, '#32213f', 0, -105, 27, 27); bulat(c, '#93ab8c', 0, -103, 22, 22);
    bulat(c, '#5f7a68', -10, -106, 9, 10); bulat(c, '#5f7a68', 10, -106, 9, 10);
    mata(c, -9, -106, 7, '#fff3b8', '#1a1024', k); mata(c, 9, -106, 7, '#fff3b8', '#1a1024', k);
    garis(c, '#32213f', 3, 'M-7,-90C-3,-94 3,-94 7,-90');
  },
  toyol(c, t, k, b) {
    c.translate(0, -Math.abs(Math.sin(t * 4)) * 3);
    if (b !== 2) {
    garis(c, '#6f9a72', 13, 'M-13,-34L-17,-6M13,-34L18,-6'); bulat(c, '#6f9a72', -20, -4, 11, 6); bulat(c, '#6f9a72', 21, -4, 11, 6);
    isi(c, '#86b585', 'M-23,-66C-34,-40-24,-22 0,-22C24,-22 34,-40 23,-66Z');
    isi(c, '#efe6d2', 'M-28,-40C-10,-32 10,-32 28,-40C28,-22 16,-14 0,-12C-16,-14-28,-22-28,-40Z');
    garis(c, '#86b585', 11, 'M-22,-60C-40,-54-46,-42-40,-32M22,-60C40,-64 46,-74 46,-84');
    bulat(c, '#d69c2f', 48, -92, 12); bulat(c, '#ffd966', 47, -93, 9.5); garis(c, '#d69c2f', 2.5, 'M47,-98L47,-88');
    }
    if (b === 1) return;
    isi(c, '#86b585', 'M-44,-108C-66,-128-74,-120-70,-108C-64,-92-50,-88-42,-90ZM44,-108C66,-128 74,-120 70,-108C64,-92 50,-88 42,-90Z');
    isi(c, '#5f8a68', 'M-48,-104C-60,-115-65,-112-63,-106C-58,-97-50,-94-46,-95ZM48,-104C60,-115 65,-112 63,-106C58,-97 50,-94 46,-95Z');
    isi(c, '#98c795', 'M-46,-100C-48,-140-26,-156 0,-156C26,-156 48,-140 46,-100C42,-72 20,-62 0,-62C-20,-62-42,-72-46,-100Z');
    isi(c, '#ffffff33', 'M-30,-128C-24,-146-8,-150 2,-149C-12,-142-20,-134-24,-120Z');
    garis(c, '#5f8a68', 2.5, 'M-4,-156C-6,-164 2,-166 4,-172M4,-156C8,-162 12,-162 14,-166');
    mata(c, -19, -103, 15, '#ff4d57', '#2a0713', k); mata(c, 19, -103, 15, '#ff4d57', '#2a0713', k);
    garis(c, '#3f6350', 4, 'M-34,-124L-12,-118M34,-124L12,-118');
    isi(c, '#2a1830', 'M-20,-82C-8,-74 10,-74 22,-86C18,-66-10,-62-20,-82Z'); isi(c, '#fff', 'M-10,-77L-6,-69L-2,-76ZM8,-76L12,-70L15,-79Z');
  },
  langsuir(c, t, k, b) {
    const s = Math.sin(t * 2) * 5; c.translate(0, -10 + Math.sin(t * 1.7) * 6);
    if (b !== 2) {
    pusing(c, 0, -120, s * .008, () => isi(c, '#1b1530', 'M0,-38C-42,-38-44,4-50,44C-54,80-72,92-62,112C-50,104-46,96-40,88C-42,104-36,110-30,116C-26,96-18,80 0,80C18,80 26,96 30,116C38,108 42,102 40,88C46,98 52,104 62,110C70,90 54,78 50,44C44,4 42,-38 0,-38Z'));
    isi(c, '#2f8f77', 'M-20,-98C-44,-66-46,-30-54,-2C-42,-12-34,-10-26,0C-18,-10-8,-10 0,0C8,-10 18,-10 26,0C34,-10 42,-12 54,-2C46,-30 44,-66 20,-98Z');
    isi(c, '#1f6a5e', 'M8,-98C28,-64 32,-34 26,0C34,-10 42,-12 54,-2C46,-30 44,-66 20,-98Z');
    garis(c, '#f0c75e', 3, 'M-46,-24C-20,-14 20,-14 46,-24'); 
    garis(c, '#2f8f77', 15, 'M-22,-88C-42,-84-50,-96-54,-108M22,-88C42,-84 50,-96 54,-108');
    garis(c, '#dbe8d8', 7, 'M-54,-108L-57,-116M54,-108L57,-116');
    garis(c, '#dbe8d8', 3, 'M-57,-116L-68,-130M-57,-116L-58,-134M-57,-116L-48,-130M57,-116L68,-130M57,-116L58,-134M57,-116L48,-130');
    }
    if (b === 1) return;
    isi(c, '#e4eddf', 'M-24,-130C-24,-154 24,-154 24,-130C24,-108 10,-96 0,-96C-10,-96-24,-108-24,-130Z');
    isi(c, '#1b1530', 'M0,-160C-34,-160-36,-120-27,-104C-24,-124-14,-138 0,-146C14,-138 24,-124 27,-104C36,-120 34,-160 0,-160Z');
    mata(c, -10, -123, 7.5, '#ffe27a', '#1a1024', k); mata(c, 10, -123, 7.5, '#ffe27a', '#1a1024', k);
    isi(c, '#b3203f', 'M-10,-107C-4,-104 4,-104 10,-107C6,-99-6,-99-10,-107Z');
  },
  penanggal(c, t, k, b) {
    c.translate(0, -8 + Math.sin(t * 2) * 7);
    if (b !== 2) {
    const w = i => Math.sin(t * 3 + i) * 7;
    for (const [i, x, l] of [[0, -22, 66], [1, -9, 88], [2, 5, 80], [3, 18, 60]]) {
      c.strokeStyle = i % 2 ? '#ff6b4a' : '#c92f4c'; c.lineWidth = 9; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x * .5, -84); c.bezierCurveTo(x + 12, -66, x - 14 + w(i), -48, x + w(i), -84 + l); c.stroke();
      bulat(c, '#ffb45e', x + w(i), -84 + l, 6.5);
    }
    isi(c, '#ff4d5e', 'M0,-40C-22,-54-20,-72-8,-72C-3,-72 0,-68 0,-66C0,-68 3,-72 8,-72C20,-72 22,-54 0,-40Z');
    }
    if (b === 1) return;
    isi(c, '#251331', 'M0,-168C-58,-168-60,-116-54,-88C-50,-70-62,-62-70,-60C-52,-50-40,-60-34,-72L34,-72C40,-60 52,-50 70,-60C62,-62 50,-70 54,-88C60,-116 58,-168 0,-168Z');
    isi(c, '#f3c9a4', 'M-35,-118C-35,-150 35,-150 35,-118C35,-90 16,-76 0,-76C-16,-76-35,-90-35,-118Z');
    isi(c, '#251331', 'M0,-160C-40,-160-42,-122-37,-108C-28,-122-8,-128 2,-146C10,-130 28,-122 37,-108C42,-122 40,-160 0,-160Z');
    mata(c, -14, -112, 9.5, '#fff', '#c8203c', k); mata(c, 14, -112, 9.5, '#fff', '#c8203c', k);
    garis(c, '#251331', 3.5, 'M-25,-126L-7,-121M25,-126L7,-121');
    isi(c, '#7c1230', 'M-15,-95C-6,-91 6,-91 15,-95C12,-80-12,-80-15,-95Z'); isi(c, '#fff', 'M-10,-93L-7,-85L-4,-92ZM10,-93L7,-85L4,-92Z');
  },
  pontianak(c, t, k, b) {
    const s = Math.sin(t * 1.6); c.translate(0, -10 + s * 6);
    if (b !== 2) {
    isi(c, '#120d20', 'M-6,-164C-54,-162-52,-110-56,-70C-58,-40-70,-28-64,-10C-40,-26-30,-30-20,-30L26,-30C40,-28 46,-20 60,-12C66,-30 56,-50 54,-76C50,-120 46,-164-6,-164Z');
    isi(c, '#f7f2f4', 'M-18,-96C-36,-60-34,-30-50,0C-36,-8-28,2-18,4C-8,-6 4,-4 12,4C22,-4 34,-6 48,2C36,-30 38,-60 20,-96Z');
    isi(c, '#cdbfd4', 'M8,-96C24,-60 20,-26 12,4C22,-4 34,-6 48,2C36,-30 38,-60 20,-96Z');
    garis(c, '#f7f2f4', 14, 'M-20,-86C-36,-82-50,-76-62,-82M20,-86C36,-80 52,-72 62,-76');
    garis(c, '#f0dfdf', 4, 'M-62,-82L-76,-90M-62,-82L-78,-80M-62,-82L-74,-70M62,-76L76,-84M62,-76L78,-74M62,-76L74,-64');
    }
    if (b === 1) return;
    isi(c, '#f6e6e4', 'M-26,-128C-26,-152 24,-152 24,-128C24,-108 10,-94-1,-94C-12,-94-26,-108-26,-128Z');
    mata(c, -11, -122, 8.5, '#ff3355', '#2a0713', k);
    isi(c, '#120d20', 'M-6,-162C-38,-160-36,-128-29,-114C-26,-130-18,-140-8,-144C-2,-124 0,-104 6,-66C16,-60 30,-66 34,-86C38,-120 28,-164-6,-162Z');
    garis(c, '#3a2c55', 2.5, 'M8,-146C16,-122 16,-100 16,-76M18,-144C28,-120 28,-100 25,-80M-34,-120C-38,-90-42,-70-46,-50');
    garis(c, '#b3203f', 3.5, 'M-17,-104C-12,-100-6,-100 0,-102');
    for (let i = 0; i < 5; i++) pusing(c, 22, -146, i * 1.257, () => bulat(c, '#fff6e8', 0, -8, 4.6, 7)); bulat(c, '#ffc94d', 22, -146, 4.5);
  },
  raya(c, t, k, b) {
    const n = 1 + Math.sin(t * 1.5) * .015; c.scale(n, 1 / n);
    if (b !== 2) {
    isi(c, '#1d1430', 'M-58,-116C-84,-104-88,-54-78,-18C-74,0-54,0-52,-14L-46,-50L46,-50L52,-14C54,0 74,0 78,-18C88,-54 84,-104 58,-116Z');
    isi(c, '#2b1e45', 'M-56,-4L-46,-60C-62,-110-52,-132-46,-140L-54,-150L-38,-150L-36,-164L-20,-156L-8,-170L4,-157L20,-168L26,-154L42,-156L44,-142L56,-138C58,-110 58,-90 46,-60L56,-4L34,-12L22,0L8,-10L-8,0L-20,-12L-34,0Z');
    isi(c, '#1d1430', 'M10,-60C30,-80 48,-110 50,-140C60,-110 56,-86 46,-60L56,-4L34,-12L22,0C24,-20 22,-40 10,-60Z');
    garis(c, '#4a3770', 4, 'M-34,-66L-28,-54M-20,-72L-15,-58M-4,-70L0,-56M12,-74L16,-60M-28,-40L-22,-28M-6,-42L-1,-30M18,-44L22,-32');
    isi(c, '#e9dcc0', 'M-70,-8L-80,6L-66,0L-64,8L-58,-2ZM70,-8L80,6L66,0L64,8L58,-2Z');
    }
    if (b === 1) return;
    if (b === 2) isi(c, '#2b1e45', 'M-44,-78L-52,-100L-46,-124L-54,-150L-38,-150L-36,-164L-20,-156L-8,-170L4,-157L20,-168L26,-154L42,-156L44,-142L56,-138L48,-112L52,-94L40,-78L20,-66L0,-72L-20,-66Z');
    bulat(c, '#ff2f4e44', -20, -118, 21); bulat(c, '#ff2f4e44', 20, -118, 21);
    mata(c, -20, -118, 13, '#ff3b52', '#ffe9a8', k); mata(c, 20, -118, 13, '#ff3b52', '#ffe9a8', k);
    garis(c, '#1d1430', 7, 'M-38,-138L-8,-126M38,-138L8,-126');
    isi(c, '#5c1030', 'M-30,-96C-10,-88 10,-88 30,-96C28,-70-28,-70-30,-96Z');
    isi(c, '#f6ecd4', 'M-26,-95L-20,-78L-15,-92ZM26,-95L20,-78L15,-92ZM-10,-77L-6,-86L-2,-76ZM10,-77L6,-86L2,-76Z');
  },
  minyak(c, t, k, b) {
    const s = Math.sin(t * 2.5) * 3; c.translate(s, 0);
    if (b !== 2) {
    bulat(c, '#0c0a16', -s, -2, 54, 9); bulat(c, '#3c3a5c', -s - 14, -4, 18, 3);
    isi(c, '#17142a', 'M-22,-70C-32,-40-36,-16-34,-4L-12,-4L-2,-44L12,-4L34,-4C34,-20 30,-44 22,-70Z');
    isi(c, '#17142a', 'M-30,-112C-38,-90-30,-64-22,-56L22,-56C30,-64 38,-90 30,-112Z');
    garis(c, '#17142a', 15, 'M-28,-104C-52,-96-56,-74-46,-58M28,-104C54,-110 58,-128 48,-142');
    bulat(c, '#17142a', -44, -54, 9); bulat(c, '#17142a', 46, -146, 9);
    garis(c, '#7f7bb5', 5, 'M-20,-100C-26,-90-24,-80-20,-72M-26,-34L-28,-20');
    garis(c, '#ffffffcc', 3, 'M8,-96C14,-92 16,-84 14,-78M20,-36L24,-22');
    for (const [x, y, p] of [[-46, -46, 0], [46, -136, 2], [-10, -56, 4], [24, -60, 5]]) { const d = (t * .7 + p) % 1; bulat(c, `rgba(23,20,42,${1 - d})`, x, y + d * 40, 3.5, 6); }
    }
    if (b === 1) return;
    isi(c, '#17142a', 'M-27,-134C-27,-164 27,-164 27,-134C27,-116 14,-104 0,-104C-14,-104-27,-116-27,-134Z'); garis(c, '#7f7bb5', 5, 'M-19,-142C-18,-150-10,-154-4,-154');
    mata(c, -11, -132, 8.5, '#ffd23f', '#17142a', k); mata(c, 11, -132, 8.5, '#ffd23f', '#17142a', k);
    isi(c, '#fff', 'M-12,-119C-4,-115 4,-115 12,-119C8,-109-8,-109-12,-119Z');
  },
  galah(c, t, k, b) {
    const s = Math.sin(t * 1.3) * .035;
    if (b !== 2) { garis(c, '#4d6b45', 11, 'M-10,-86C-18,-60-10,-30-16,-4M10,-86C18,-58 10,-30 16,-4');
    garis(c, '#7a9a5d', 4, 'M-14,-56L-8,-56M9,-56L16,-56M-16,-28L-10,-28M10,-28L17,-28'); bulat(c, '#4d6b45', -21, -3, 13, 5); } bulat(c, '#4d6b45', 21, -3, 13, 5);
    pusing(c, 0, -86, s, () => {
      if (b !== 2) {
      isi(c, '#7a4a35', 'M-16,-22C-20,0-22,12-24,18C-10,12 10,12 24,18C22,10 20,0 16,-22Z'); garis(c, '#d99b56', 3, 'M-19,0L19,0M-21,9L21,9');
      isi(c, '#5f8050', 'M-13,-62C-18,-40-18,-26-16,-16L16,-16C18,-26 18,-40 13,-62Z');
      garis(c, '#5f8050', 9, 'M-12,-56C-40,-40-36,-6-44,26M12,-56C40,-36 36,-4 46,30');
      garis(c, '#5f8050', 3.5, 'M-44,26L-52,38M-44,26L-43,42M-44,26L-35,38M46,30L38,42M46,30L47,46M46,30L55,42');
      }
      if (b === 1) return;
      isi(c, '#6f945c', 'M-17,-70C-19,-92 19,-92 17,-70C16,-56 8,-50 0,-50C-8,-50-16,-56-17,-70Z');
      isi(c, '#2c3a2c', 'M-19,-70C-24,-92-6,-96 0,-90C8,-97 24,-90 19,-70C14,-80 4,-82 0,-80C-6,-82-14,-80-19,-70Z');
      mata(c, -7, -69, 6, '#fff3b8', '#1a1024', k); mata(c, 7, -69, 6, '#fff3b8', '#1a1024', k); bulat(c, '#22301f', 0, -57, 4.5, 3.5);
    });
  },
  jerangkung(c, t, k, bg) {
    const s = Math.sin(t * 5) * .05, b = '#efe7cf', g = '#a89a93';
    if (bg !== 2) {
    garis(c, b, 7, 'M-11,-34L-15,-6M11,-34L15,-6'); garis(c, b, 6, 'M-15,-4L-26,-4M15,-4L26,-4');
    garis(c, g, 7, 'M0,-104L0,-52'); garis(c, b, 6, 'M-20,-94C-8,-88 8,-88 20,-94M-20,-83C-8,-77 8,-77 20,-83M-16,-72C-8,-67 8,-67 16,-72');
    isi(c, '#8c2f55', 'M-20,-60C-8,-54 8,-54 20,-60L30,-20C12,-12-12,-12-30,-20Z');
    garis(c, '#f0b64f', 3, 'M-26,-32C-10,-25 10,-25 26,-32M-10,-50L-14,-34M10,-50L14,-34M0,-48L0,-32');
    pusing(c, -20, -98, s * 3, () => garis(c, b, 6, 'M0,0L-24,18L-34,-4')); pusing(c, 20, -98, -s * 3, () => { garis(c, b, 6, 'M0,0L24,20L40,6'); garis(c, b, 7, 'M34,18L48,-12'); bulat(c, b, 31, 20, 5); bulat(c, b, 37, 22, 5); bulat(c, b, 45, -15, 5); bulat(c, b, 51, -12, 5); });
    }
    if (bg === 1) return;
    pusing(c, 0, -108, s, () => {
      isi(c, b, 'M-29,-24C-31,-56 31,-56 29,-24C28,-10 20,-6 17,-4L16,8L-16,8L-17,-4C-20,-6-28,-10-29,-24Z');
      isi(c, '#d3c7b4', 'M12,-46C32,-40 30,-22 28,-18C27,-10 20,-6 17,-4L16,8L8,8C16,-10 20,-30 12,-46Z');
      bulat(c, '#2a1830', -12, -20, 10, 11); bulat(c, '#2a1830', 12, -20, 10, 11);
      if (!k) { bulat(c, '#7fe0c3', -11, -19, 4.5); bulat(c, '#7fe0c3', 13, -19, 4.5); }
      isi(c, '#2a1830', 'M0,-11L-4,-4L4,-4Z'); garis(c, '#2a1830', 2.5, 'M-12,2L12,2M-6,-2L-6,7M0,-2L0,7M6,-2L6,7');
    });
  },
  pelesit(c, t, k, b) {
    c.translate(0, -12 + Math.sin(t * 6) * 3);
    if (b !== 2) {
    garis(c, '#3f7a4c', 5, 'M-24,-46L-40,-20L-34,4M0,-44L-4,-18L6,4M22,-50L34,-24L30,2');
    garis(c, '#5fa85e', 11, 'M-14,-58L-52,-104'); garis(c, '#3f7a4c', 6, 'M-52,-104L-66,-34L-54,4');
    isi(c, '#5fa85e', 'M34,-86C10,-90-40,-70-76,-44C-46,-32 10,-32 36,-46Z');
    garis(c, '#c8e07a', 3, 'M-54,-46C-52,-42-50,-38-50,-38M-36,-50C-33,-44-32,-40-32,-36M-16,-54C-12,-46-11,-40-11,-36M6,-56C10,-48 11,-42 10,-37');
    pusing(c, 10, -78, Math.sin(t * 26) * .06, () => { isi(c, '#d9f7e6bb', 'M8,4C-20,-26-64,-34-86,-10C-60,6-20,14 8,4Z'); garis(c, '#7fbf9a', 2, 'M4,3C-22,-8-50,-14-78,-10M-24,-6L-40,-20M-10,-2L-24,-20'); });
    }
    if (b === 1) return;
    isi(c, '#74bd6a', 'M24,-94C36,-116 76,-108 72,-78C70,-54 52,-44 36,-48C20,-54 16,-78 24,-94Z');
    garis(c, '#3f7a4c', 3.5, 'M42,-106C40,-134 24,-148 6,-150M56,-106C62,-132 56,-150 44,-164');
    mata(c, 38, -84, 13, '#ff5f6d', '#2a0713', k); mata(c, 62, -84, 11, '#ff5f6d', '#2a0713', k);
    garis(c, '#2c5538', 3.5, 'M40,-60C48,-54 58,-55 64,-62M46,-57L46,-51M55,-57L55,-51');
  },
  bajang(c, t, k, b) {
    const s = Math.sin(t * 2) * .12;
    if (b !== 2) {
    pusing(c, -42, -44, s, () => { garis(c, '#2e2547', 19, 'M0,0C-30,-6-38,-44-20,-70C-10,-84 6,-80 4,-68'); garis(c, '#a893d6', 7, 'M-26,-18L-13,-12M-34,-38L-20,-36M-29,-60L-15,-54M-12,-79L-6,-66'); });
    garis(c, '#241c3a', 13, 'M-34,-36L-38,-6M28,-36L30,-6'); garis(c, '#3a2f59', 13, 'M-20,-34L-20,-4M42,-38L46,-4');
    isi(c, '#3a2f59', 'M-52,-50C-50,-78-10,-76 20,-82C46,-86 60,-64 54,-44C46,-22-20,-20-42,-26C-52,-30-54,-40-52,-50Z');
    garis(c, '#a893d6', 5, 'M-30,-66C-34,-54-32,-46-28,-40M-10,-70C-14,-58-12,-48-8,-42M10,-74C6,-62 8,-52 12,-46');
    }
    if (b === 1) return;
    isi(c, '#3a2f59', 'M20,-112L18,-142L38,-124ZM72,-112L74,-142L54,-124Z'); isi(c, '#ff8fa8', 'M25,-120L23,-133L33,-124ZM67,-120L69,-133L59,-124Z');
    isi(c, '#463a69', 'M16,-100C16,-130 76,-130 76,-100C76,-80 62,-68 48,-66C32,-68 16,-80 16,-100Z');
    isi(c, '#e9def7', 'M46,-124C42,-108 42,-98 36,-84C40,-70 56,-70 60,-84C54,-98 54,-108 50,-124Z');
    mata(c, 30, -100, 9.5, '#c7ff6b', '#1a1024', k); mata(c, 63, -100, 9.5, '#c7ff6b', '#1a1024', k);
    bulat(c, '#2a1830', 48, -86, 5, 3.5); garis(c, '#2a1830', 2.5, 'M48,-83L48,-78M40,-78C44,-74 52,-74 56,-78M34,-84L16,-86M34,-80L18,-76M62,-84L80,-86M62,-80L78,-76');
  },
  harimau(c, t, k, b) {
    const n = Math.sin(t * 2) * 2;
    if (b !== 2) {
    pusing(c, 34, -24, Math.sin(t * 1.8) * .15, () => { garis(c, '#f08a3c', 13, 'M0,0C36,2 44,-24 34,-50'); garis(c, '#2a1830', 6, 'M26,-8L34,2M36,-24L45,-20M34,-46L35,-52'); });
    garis(c, '#f08a3c', 20, 'M-18,-40L-24,-8M18,-40L24,-8'); bulat(c, '#ffe9cf', -27, -5, 16, 8); bulat(c, '#ffe9cf', 27, -5, 16, 8);
    isi(c, '#f08a3c', 'M-34,-98C-46,-70-38,-40-30,-34L30,-34C38,-40 46,-70 34,-98Z'); isi(c, '#ffe9cf', 'M-16,-94C-22,-70-18,-50-12,-46L12,-46C18,-50 22,-70 16,-94Z');
    isi(c, '#345a9e', 'M-34,-56C-12,-48 12,-48 34,-56L38,-20C14,-12-14,-12-38,-20Z'); garis(c, '#9fc3ff', 2.5, 'M-35,-42C-12,-34 12,-34 35,-42M-36,-30C-12,-22 12,-22 36,-30M-16,-50L-18,-17M16,-50L18,-17M0,-49L0,-14');
    garis(c, '#f08a3c', 17, 'M-32,-88C-52,-84-58,-70-52,-54M32,-88C54,-92 60,-106 54,-118'); garis(c, '#2a1830', 5, 'M-52,-82L-46,-74M-60,-68L-50,-66M52,-94L46,-84M62,-106L52,-102');
    garis(c, '#fff', 3, 'M-58,-50L-60,-42M-52,-48L-52,-40M-46,-50L-44,-42M48,-124L46,-132M54,-126L54,-134M60,-124L62,-131');
    }
    if (b === 1) return;
    c.translate(0, n);
    bulat(c, '#f08a3c', -32, -146, 13); bulat(c, '#f08a3c', 32, -146, 13); bulat(c, '#2a1830', -32, -146, 6); bulat(c, '#2a1830', 32, -146, 6);
    isi(c, '#f79a45', 'M-42,-120C-42,-160 42,-160 42,-120C42,-96 22,-86 0,-86C-22,-86-42,-96-42,-120Z');
    isi(c, '#ffe9cf', 'M-24,-104C-20,-116-6,-114 0,-110C6,-114 20,-116 24,-104C22,-90 8,-86 0,-86C-8,-86-22,-90-24,-104Z');
    garis(c, '#2a1830', 5, 'M0,-149L0,-136M-11,-148L-8,-138M11,-148L8,-138M-41,-122L-31,-119M-39,-110L-30,-111M41,-122L31,-119M39,-110L30,-111');
    mata(c, -17, -124, 8.5, '#ffe14d', '#1a1024', k); mata(c, 17, -124, 8.5, '#ffe14d', '#1a1024', k);
    isi(c, '#c9384f', 'M-7,-112L7,-112L0,-105Z'); isi(c, '#5c1030', 'M-13,-101C-4,-98 4,-98 13,-101C10,-89-10,-89-13,-101Z'); isi(c, '#fff', 'M-10,-100L-7,-92L-4,-99ZM10,-100L7,-92L4,-99Z');
  },
  puaka(c, t, k, b) {
    const n = Math.sin(t * 1.3);
    if (b !== 2) {
      isi(c, '#3a2a22', 'M-44,-104C-78,-108-86,-60-74,-26C-84,-14-92,-6-94,2L-78,-4L-74,6L-66,-4L-56,6L-54,-8C-62,-34-56,-60-46,-72ZM44,-104C78,-108 86,-60 74,-26C84,-14 92,-6 94,2L78,-4L74,6L66,-4L56,6L54,-8C62,-34 56,-60 46,-72Z');
      isi(c, '#5b4030', 'M-46,-112C-54,-70-44,-34-62,2L-44,-6L-36,4L-24,-8L-12,4L0,-6L12,4L24,-8L36,4L44,-6L62,2C44,-34 54,-70 46,-112Z');
      isi(c, '#432e25', 'M16,-112C30,-70 22,-30 24,-8L36,4L44,-6L62,2C44,-34 54,-70 46,-112Z');
      garis(c, '#2c1d1a', 4, 'M-24,-76C-28,-50-22,-34-30,-12M-6,-70C-2,-46-10,-30-6,-8M12,-74C16,-50 8,-34 14,-12M-72,-70C-66,-54-70,-44-64,-30M72,-70C66,-54 70,-44 64,-30');
      isi(c, '#5f8f4a', 'M-62,-98C-54,-112-30,-108-26,-94C-36,-88-40,-78-46,-84C-52,-78-62,-86-62,-98ZM62,-98C54,-112 34,-108 28,-96C36,-88 42,-76 48,-84C54,-78 62,-86 62,-98Z');
    }
    if (b === 1) return;
    garis(c, '#4a3428', 9, 'M-20,-134C-26,-150-42,-150-52,-166M20,-134C26,-150 42,-150 52,-166'); garis(c, '#4a3428', 5, 'M-34,-150C-46,-146-58,-148-68,-154M-28,-146C-28,-158-24,-164-22,-172M34,-150C46,-146 58,-148 68,-154M28,-146C28,-158 24,-164 22,-172');
    for (const [x, y] of [[-68, -155], [-52, -167], [68, -155], [52, -167]]) pusing(c, x, y, n * .2 + x, () => bulat(c, '#7fb058', 0, -4, 4, 8));
    isi(c, '#6b4b37', 'M-34,-112C-38,-146-16,-146 0,-142C16,-146 38,-146 34,-112C34,-92 22,-78 0,-76C-22,-78-34,-92-34,-112Z');
    isi(c, '#2a1a1c', 'M-28,-122L-6,-114C-8,-104-26,-106-28,-122ZM28,-122L6,-114C8,-104 26,-106 28,-122Z');
    if (!k) { bulat(c, '#ffd23f', -15, -113, 6, 5); bulat(c, '#ffd23f', 15, -113, 6, 5); bulat(c, '#fff7c9', -15, -114, 2.5); bulat(c, '#fff7c9', 15, -114, 2.5); }
    isi(c, '#2a1a1c', 'M-22,-98C-8,-94 8,-94 22,-98C20,-82-20,-82-22,-98Z'); isi(c, '#f0dfb8', 'M-18,-97L-14,-87L-10,-96ZM-5,-95L-1,-86L3,-95ZM10,-96L14,-87L18,-97Z');
    isi(c, '#5f8f4a', 'M-30,-136C-16,-148 16,-148 30,-136C18,-134 12,-126 4,-134C-4,-126-16,-134-30,-136Z');
  },
  nenek(c, t, k, b) {
    const n = Math.sin(t * 1.5) * 2;
    if (b !== 2) {
      garis(c, '#7a5238', 7, 'M46,2C42,-30 52,-60 46,-96C44,-112 58,-116 62,-106'); 
      isi(c, '#8c3a2f', 'M-34,-46L30,-46L38,2C14,8-20,8-42,2Z'); garis(c, '#f0b64f', 3, 'M-39,-14C-16,-8 14,-8 36,-14'); for (const x of [-24, -6, 12, 26]) bulat(c, '#f0b64f', x, -26, 3.5, 6);
      isi(c, '#5d4a78', 'M-40,-90C-20,-128 40,-124 42,-76C44,-56 40,-44 34,-36C10,-28-20,-28-40,-38C-46,-56-46,-76-40,-90Z'); isi(c, '#463660', 'M14,-114C38,-108 44,-84 42,-70C42,-56 40,-44 34,-36L10,-33C26,-56 26,-88 14,-114Z');
      garis(c, '#5d4a78', 14, 'M26,-76C38,-70 44,-66 46,-62'); bulat(c, '#c99f7c', 47, -61, 7);
    }
    if (b === 1) return; c.translate(0, n);
    isi(c, '#e6e1ea', 'M-14,-134C-44,-134-50,-100-44,-64C-38,-70-36,-76-34,-80L6,-80C8,-74 10,-68 16,-64C22,-100 16,-134-14,-134Z');
    isi(c, '#d3a583', 'M-36,-104C-38,-126 10,-126 8,-104C8,-86-2,-76-14,-76C-26,-76-36,-86-36,-104Z'); isi(c, '#b88766', 'M-18,-102C-22,-92-24,-90-18,-88C-12,-88-10,-92-12,-102Z');
    isi(c, '#e6e1ea', 'M-14,-132C-40,-132-42,-108-38,-96C-34,-112-26,-118-14,-120C-2,-118 6,-112 10,-96C14,-108 12,-132-14,-132Z'); bulat(c, '#cfc7d8', -10, -138, 11, 9); garis(c, '#e5484d', 3.5, 'M-26,-142L8,-134');
    mata(c, -26, -103, 6, '#ffe27a', '#1a1024', k); mata(c, -2, -103, 6, '#ffe27a', '#1a1024', k); garis(c, '#8f6248', 2.5, 'M-34,-113L-20,-110M6,-113L-8,-110M-34,-94L-30,-90M6,-94L2,-90');
    garis(c, '#6a2436', 3.5, 'M-24,-84C-18,-80-10,-80-4,-85'); isi(c, '#fff', 'M-14,-82L-11,-77L-8,-82Z');
  },
  air(c, t, k, b) {
    const w = i => Math.sin(t * 2.4 + i) * 3;
    if (b !== 2) {
      bulat(c, '#2a86b8', 0, -2, 66 + w(0), 11); bulat(c, '#7fdcff', -6, -4, 44 - w(1), 6); 
      isi(c, '#14304a', 'M-26,-102C-56,-88-54,-40-52,-6C-34,-14-30,0-16,-4C-6,-10 6,-10 16,-4C30,0 34,-14 52,-6C54,-40 56,-88 26,-102Z'); isi(c, '#1f4c6b', 'M-24,-100C-46,-80-42,-40-40,-10C-32,-12-28,-2-16,-4C-6,-10 0,-10 4,-8C-8,-40-10,-70-24,-100Z');
      garis(c, '#14304a', 14, 'M-26,-88C-52,-84-60,-68-62,-50M26,-88C52,-84 60,-68 62,-50'); garis(c, '#8fd0dc', 4, 'M-62,-48L-70,-34M-62,-48L-62,-32M-62,-48L-54,-34M62,-48L70,-34M62,-48L62,-32M62,-48L54,-34');
      garis(c, '#4f9a62', 5, 'M-20,-84C-26,-66-16,-52-22,-34M12,-80C20,-62 8,-48 14,-26M30,-70C34,-58 28,-48 32,-38');
    }
    if (b === 1) return;
    isi(c, '#0d2036', 'M0,-162C-42,-162-42,-118-44,-84C-40,-78-36,-92-34,-74C-30,-84-28,-86-24,-78L24,-78C28,-86 30,-84 34,-74C36,-92 40,-78 44,-84C42,-118 42,-162 0,-162Z');
    isi(c, '#9fd6d8', 'M-26,-124C-26,-148 26,-148 26,-124C26,-104 12,-90 0,-90C-12,-90-26,-104-26,-124Z'); isi(c, '#0d2036', 'M0,-154C-30,-154-34,-124-27,-104C-24,-124-18,-132-12,-138L-8,-122L-2,-142L6,-126L12,-138C20,-130 24,-122 27,-104C34,-124 30,-154 0,-154Z');
    bulat(c, '#14304a', -11, -115, 9, 9); bulat(c, '#14304a', 11, -115, 9, 9); if (!k) { bulat(c, '#c9fbff', -11, -115, 4.5); bulat(c, '#c9fbff', 11, -115, 4.5); }
    bulat(c, '#14304a', 0, -99, 5, 6); for (const [x, p] of [[-38, 0], [36, .5], [-22, .8]]) { const d = (t * .6 + p) % 1; bulat(c, `rgba(127,220,255,${1 - d})`, x, -76 + d * 60, 3, 5); }
  },
  jembalang(c, t, k, b) {
    const n = Math.sin(t * 2.2) * 2;
    if (b !== 2) {
      garis(c, '#4a2d24', 7, 'M-30,-66C-42,-82-38,-96-50,-110M-22,-72C-24,-92-16,-104-20,-122M30,-66C42,-84 38,-98 52,-108'); garis(c, '#4a2d24', 4, 'M-42,-90L-56,-92M-20,-100L-8,-112M42,-88L56,-88');
      isi(c, '#6d4230', 'M-44,-58C-52,-30-62,-14-72,0L-52,-4L-44,6L-30,-4L-14,5L0,-5L14,5L30,-4L44,6L52,-4L72,0C62,-14 52,-30 44,-58C30,-80-30,-80-44,-58Z'); isi(c, '#523023', 'M20,-72C30,-44 26,-20 30,-4L44,6L52,-4L72,0C62,-14 52,-30 44,-58C38,-68 30,-70 20,-72Z');
      garis(c, '#6d4230', 12, 'M-46,-44C-66,-44-70,-32-72,-20M46,-44C66,-46 74,-60 74,-70'); garis(c, '#e9dcc0', 3.5, 'M-72,-18L-80,-8M-72,-18L-72,-6M-72,-18L-64,-8M74,-72L66,-84M74,-72L75,-86M74,-72L84,-82');
      bulat(c, '#ff7a45', -18, -22, 3); bulat(c, '#ff7a45', 12, -16, 3); bulat(c, '#ff7a45', 26, -28, 2.4);
    }
    if (b === 1) return; c.translate(0, n);
    isi(c, '#e9dcc0', 'M-28,-92C-44,-96-46,-110-42,-118C-38,-106-28,-106-18,-100ZM28,-92C44,-96 46,-110 42,-118C38,-106 28,-106 18,-100Z');
    isi(c, '#865440', 'M-36,-72C-40,-104-18,-106 0,-104C18,-106 40,-104 36,-72C34,-52 18,-44 0,-44C-18,-44-34,-52-36,-72Z');
    mata(c, -14, -80, 8.5, '#ffb52e', '#2a0713', k); mata(c, 14, -80, 8.5, '#ffb52e', '#2a0713', k); garis(c, '#4a2d24', 5, 'M-26,-94L-7,-88M26,-94L7,-88');
    isi(c, '#3a1620', 'M-24,-66C-8,-60 8,-60 24,-66C20,-48-20,-48-24,-66Z'); isi(c, '#f6ecd4', 'M-20,-60L-17,-72L-12,-59ZM20,-60L17,-72L12,-59ZM-6,-52L-3,-58L0,-51ZM5,-52L8,-59L11,-53Z');
  },
  mambang(c, t, k, b) {
    const s = Math.sin(t * 2) * 5; c.translate(0, -12 + s);
    if (b !== 2) {
      isi(c, '#d85a18', 'M-14,-92C-40,-70-34,-40-58,-10C-40,-14-34,-2-22,2C-14,-8-4,-4 0,6C4,-4 14,-8 22,2C34,-2 40,-14 58,-10C34,-40 40,-70 14,-92Z');
      isi(c, '#ffc53d', 'M-12,-92C-30,-68-22,-40-36,-16C-24,-20-18,-8-10,-6C-4,-14 4,-14 10,-6C18,-8 24,-20 36,-16C22,-40 30,-68 12,-92Z');
      isi(c, '#fff08a', 'M-7,-88C-16,-64-10,-44-14,-28C-6,-34 6,-34 14,-28C10,-44 16,-64 7,-88Z');
      garis(c, '#ffc53d', 10, 'M-16,-84C-38,-84-50,-96-58,-112M16,-84C38,-84 50,-96 58,-112');
      for (const q of [-1, 1]) { bulat(c, '#ff9030', q * 60, -118, 9); bulat(c, '#fff08a', q * 60, -120, 5); }
    }
    if (b === 1) return;
    for (let i = 0; i < 8; i++) pusing(c, 0, -116, i * .785 + t * .3, () => isi(c, i % 2 ? '#ff9030' : '#ffc53d', 'M-9,-30L0,-50L9,-30Z'));
    bulat(c, '#ffc53d', 0, -116, 31); bulat(c, '#f9e2b0', 0, -114, 25);
    mata(c, -10, -117, 7.5, '#ffffff', '#a81c34', k); mata(c, 10, -117, 7.5, '#ffffff', '#a81c34', k); garis(c, '#8a3410', 3, 'M-18,-129L-5,-126M18,-129L5,-126'); isi(c, '#a81c34', 'M-10,-103C-4,-99 4,-99 10,-103C6,-94-6,-94-10,-103Z');
  },
  polong(c, t, k, b) {
    c.translate(0, -10 + Math.sin(t * 2.4) * 5);
    if (b !== 2) {
      isi(c, '#701028', 'M-20,-84C-34,-54-20,-34-30,-8C-18,-14-14,2-4,4C0,-10 8,-6 12,2C20,-4 18,-16 30,-8C22,-34 34,-54 20,-84Z'); isi(c, '#dc3a48', 'M-12,-84C-20,-56-8,-36-14,-14C-6,-20 0,-18 4,-12C8,-36 16,-56 10,-84Z');
      for (const [x, y, r] of [[-38, -40, 6], [40, -54, 7], [34, -22, 4], [-30, -66, 4]]) { bulat(c, '#a81c34', x, y + Math.sin(t * 3 + x) * 4, r, r * 1.3); bulat(c, '#ffffff', x - 2, y - 3 + Math.sin(t * 3 + x) * 4, 1.6); }
      garis(c, '#a81c34', 9, 'M-18,-76C-34,-70-40,-60-38,-50M18,-76C34,-74 42,-68 40,-60');
    }
    if (b === 1) return;
    isi(c, '#a81c34', 'M0,-168C-10,-150-40,-140-38,-110C-36,-88-18,-78 0,-78C18,-78 36,-88 38,-110C40,-140 10,-150 0,-168Z'); isi(c, '#dc3a48', 'M-4,-156C-14,-142-34,-134-32,-112C-30,-96-18,-88-6,-86C-22,-104-18,-134-4,-156Z'); bulat(c, '#ffffff', -18, -126, 5, 8);
    mata(c, -12, -110, 9, '#fff08a', '#0b0718', k); mata(c, 14, -110, 9, '#fff08a', '#0b0718', k); isi(c, '#0b0718', 'M-14,-95C-6,-90 8,-90 16,-95C12,-82-10,-82-14,-95Z'); isi(c, '#ffffff', 'M-9,-93L-6,-86L-3,-92ZM6,-92L9,-86L12,-93Z');
  },
  bangkit(c, t, k, b) {
    const s = Math.sin(t * 1.4) * .05;
    if (b !== 2) {
      isi(c, '#6d3d28', 'M-60,0C-50,-20-30,-22 0,-22C30,-22 50,-20 60,0Z'); for (const x of [-46, -20, 14, 40]) bulat(c, '#96603a', x, -8, 9, 5);
      isi(c, '#cfcbd8', 'M-26,-96C-40,-60-34,-34-32,-14L32,-14C34,-34 40,-60 26,-96Z'); isi(c, '#9b98ac', 'M8,-96C22,-60 18,-34 14,-14L32,-14C34,-34 40,-60 26,-96Z'); garis(c, '#66627a', 3, 'M-30,-70L-8,-62M-32,-44L-4,-38M30,-58L10,-52');
      garis(c, '#5f8a68', 12, 'M-24,-84C-46,-84-58,-88-66,-96M24,-84C46,-86 56,-92 62,-102'); garis(c, '#5f8a68', 4, 'M-66,-96L-78,-100M-66,-96L-76,-108M-66,-96L-68,-110M62,-102L74,-108M62,-102L70,-116M62,-102L60,-116');
    }
    if (b === 1) return;
    pusing(c, 0, -100, s, () => { isi(c, '#5f8a68', 'M-28,-20C-30,-52 30,-52 28,-20C28,-2 14,6 0,6C-14,6-28,-2-28,-20Z'); isi(c, '#86b585', 'M-24,-24C-22,-44 0,-48 10,-44C-6,-40-14,-26-16,-6C-22,-10-24,-16-24,-24Z'); garis(c, '#17102e', 4, 'M-20,-42L-24,-54M-8,-46L-8,-58M6,-46L10,-58M18,-40L26,-50');
      bulat(c, '#17102e', -11, -20, 9, 9); bulat(c, '#17102e', 12, -20, 9, 9); if (!k) { bulat(c, '#b39df0', -11, -20, 5); bulat(c, '#ffffff', 12, -20, 4); } isi(c, '#17102e', 'M-14,-5L14,-7L12,1L-12,2Z'); garis(c, '#cfcbd8', 3, 'M-8,-5L-8,0M2,-6L2,0'); });
  },
  bolaapi(c, t, k, b) {
    c.translate(0, -8 + Math.sin(t * 3) * 7); const f = Math.sin(t * 9) * 3;
    if (b !== 2) { isi(c, '#a81c34', 'M-30,-60C-44,-30-24,-24-30,-4C-14,-14-10,0 0,8C8,-4 12,-14 28,-2C24,-24 44,-32 30,-60Z'); isi(c, '#ff9030', 'M-20,-58C-28,-34-10,-30-14,-14C-4,-22 0,-12 4,-6C8,-18 14,-26 12,-34C22,-40 24,-50 20,-58Z'); }
    if (b === 1) return;
    isi(c, '#d85a18', 'M0,-150C-10,-134-24,-140-30,-126C-52,-120-50,-96-46,-82C-42,-54-20,-44 0,-44C20,-44 42,-54 46,-82C52,-104 40,-112 38,-128C28,-122 22,-126 18,-138C10,-130 6,-136 0,-150Z'); bulat(c, '#ff9030', 0, -86, 37 + f * .4); bulat(c, '#ffc53d', 0, -82, 28); bulat(c, '#fff08a', -6, -88, 16, 13);
    isi(c, '#47251c', 'M-26,-98L-6,-90L-8,-78C-18,-76-26,-82-26,-98ZM26,-98L6,-90L8,-78C18,-76 26,-82 26,-98Z'); if (!k) { bulat(c, '#ffffff', -14, -85, 4); bulat(c, '#ffffff', 14, -85, 4); } isi(c, '#47251c', 'M-18,-68C-6,-62 6,-62 18,-68C14,-52-14,-52-18,-68Z'); isi(c, '#fff08a', 'M-10,-66L-6,-59L-2,-65ZM2,-65L6,-59L10,-66Z');
  },
  lumpur(c, t, k, b) {
    const n = Math.sin(t * 2) * 2;
    if (b !== 2) {
      bulat(c, '#12304a', 0, -3, 74, 12); bulat(c, '#2a7fa0', -14, -5, 40, 5); isi(c, '#47251c', 'M-54,-54C-66,-28-70,-12-74,0C-40,8 40,8 74,0C70,-14 66,-30 54,-54Z'); isi(c, '#6d3d28', 'M-48,-54C-58,-30-56,-16-58,-4C-36,2-10,0 2,-2C-14,-20-12,-40-6,-54Z');
      garis(c, '#47251c', 18, 'M-46,-46C-70,-46-78,-34-80,-18M46,-46C68,-56 74,-68 74,-80'); bulat(c, '#47251c', -80, -14, 11, 9); bulat(c, '#47251c', 74, -84, 11); for (const [x, p] of [[-30, 0], [18, .4], [38, .7]]) { const d = (t * .5 + p) % 1; bulat(c, '#6d3d28', x, -20 + d * 14, 5, 6); }
      bulat(c, '#dc3a48', 30, -22, 12, 6); garis(c, '#f9e2b0', 3, 'M22,-26L38,-26');
    }
    if (b === 1) return; c.translate(0, n);
    isi(c, '#47251c', 'M-46,-66C-54,-104-30,-116 0,-116C30,-116 54,-104 46,-66C40,-48 20,-42 0,-42C-20,-42-40,-48-46,-66Z'); isi(c, '#6d3d28', 'M-40,-72C-44,-100-22,-110 4,-110C-14,-100-22,-80-20,-52C-32,-54-38,-62-40,-72Z');
    garis(c, '#35875a', 5, 'M-14,-114C-18,-126-26,-130-30,-138M-8,-115L-8,-134M10,-114C14,-126 22,-128 26,-138'); bulat(c, '#5fae5c', -31, -140, 6, 4); bulat(c, '#5fae5c', 27, -140, 6, 4);
    mata(c, -17, -84, 11, '#b5f0ff', '#0c1a30', k); mata(c, 17, -84, 11, '#b5f0ff', '#0c1a30', k); isi(c, '#17102e', 'M-24,-62C-8,-56 8,-56 24,-62C22,-48-22,-48-24,-62Z');
  },
  orangorang(c, t, k, b) {
    const s = Math.sin(t * 1.8) * .05; c.translate(0, -Math.abs(Math.sin(t * 3)) * 5);
    if (b !== 2) {
      garis(c, '#6d3d28', 8, 'M0,-60L0,-2'); pusing(c, 0, -80, s, () => { garis(c, '#6d3d28', 7, 'M-66,-6L66,-6'); isi(c, '#a81c34', 'M-28,-16C-30,10-32,28-34,46L34,46C32,28 30,10 28,-16Z'); isi(c, '#dc3a48', 'M-24,-14C-26,10-28,28-28,44L-6,44L-6,-14Z'); garis(c, '#a81c34', 16, 'M-26,-6L-52,-4M26,-6L52,-4'); garis(c, '#ffc53d', 4, 'M-54,-6L-72,-14M-54,-4L-74,0M-54,-2L-68,12M54,-6L72,-14M54,-4L74,0M54,-2L68,12M-24,46L-28,58M-10,46L-12,60M6,46L6,60M22,46L26,58');
        isi(c, '#5cc8ff', 'M8,10L24,10L24,26L8,26Z'); garis(c, '#f9e2b0', 2.5, 'M6,8L10,12M22,8L26,12M6,28L10,24M26,28L22,24'); garis(c, '#e6b878', 5, 'M-30,24L30,24'); });
    }
    if (b === 1) return;
    pusing(c, 0, -106, s * 2, () => { bulat(c, '#e6b878', 0, -14, 25, 24); bulat(c, '#f9e2b0', -6, -18, 14, 13); isi(c, '#96603a', 'M-46,-26C-20,-34 20,-34 46,-26C24,-20-24,-20-46,-26Z'); isi(c, '#ffc53d', 'M-44,-28C-22,-36-14,-56 0,-62C14,-56 22,-36 44,-28C18,-36-18,-36-44,-28Z');
      garis(c, '#ffc53d', 4, 'M-22,-20L-32,-8M22,-20L32,-8M-18,6L-24,16M18,6L24,16'); if (k) garis(c, '#17102e', 3, 'M-15,-14L-5,-14M5,-14L15,-14'); else { bulat(c, '#17102e', -10, -14, 6); bulat(c, '#17102e', 10, -14, 6); bulat(c, '#ff9030', -10, -14, 3); bulat(c, '#ff9030', 10, -14, 3); } garis(c, '#17102e', 3, 'M-12,-1L12,-1M-8,-4L-8,2M0,-4L0,2M8,-4L8,2'); });
  },
};
// Bentuk naik taraf: lukisan asal dengan warna baru dan tambahan. fb tambahan badan, fk tambahan kepala
const naikL = (asal, warna, fb, fk) => (c, t, k, b) => { _tukar = warna; c.save(); LUKIS[asal](c, t, k, b); c.restore(); _tukar = null; c.save(); if (b !== 2) fb?.(c, t); if (b !== 1) fk?.(c, t); c.restore(); };
const mahkota = (c, x, y, s = 1, w = '#ffc53d') => { c.save(); c.translate(x, y); c.scale(s, s); isi(c, w, 'M-24,0L-28,-22L-13,-10L0,-28L13,-10L28,-22L24,0Z'); isi(c, '#ff9030', 'M-24,0L24,0L23,6L-23,6Z'); for (const a of [-12, 0, 12]) bulat(c, '#dc3a48', a, 1, 3); c.restore(); };
LUKIS.pocongtua = naikL('pocong', { '#f4eddc': '#c48a50', '#cfc3cf': '#8a6a4a', '#b9a9bb': '#6d3d28', '#a5644e': '#a81c34', '#93ab8c': '#5f8a68', '#fff3b8': '#ff9030' },
  c => { garis(c, '#a81c34', 6, 'M-46,-94C-20,-84 20,-84 46,-94M-40,-44C-14,-34 14,-34 40,-44'); garis(c, '#5fae5c', 5, 'M-38,-20C-30,-34-40,-44-34,-56M34,-26C28,-38 38,-46 34,-58'); isi(c, '#f9e2b0', 'M-9,-84L9,-84L9,-54L-9,-54Z'); garis(c, '#a81c34', 3, 'M-4,-78L4,-74M4,-78L-4,-70M0,-68L0,-58'); }, c => { garis(c, '#e4dcff', 5, 'M-12,-88C-14,-76-8,-70-8,-62M0,-86L0,-60M12,-88C14,-76 8,-70 8,-62'); });
LUKIS.bajangsenja = naikL('bajang', { '#3a2f59': '#701028', '#463a69': '#a81c34', '#2e2547': '#3a0a1c', '#241c3a': '#3a0a1c', '#a893d6': '#ff9030', '#c7ff6b': '#fff08a', '#e9def7': '#f0c090' },
  (c, t) => { pusing(c, -36, -48, -Math.sin(t * 2) * .16 - .5, () => { garis(c, '#3a0a1c', 14, 'M0,0C-34,-2-46,-34-34,-62'); garis(c, '#ff9030', 6, 'M-24,-8L-16,-2M-38,-28L-28,-26M-40,-48L-30,-48'); }); garis(c, '#ffc53d', 5, 'M4,-84L-2,-98M18,-86L16,-102M-12,-80L-22,-92'); }, c => garis(c, '#ffc53d', 5, 'M46,-128L46,-118M38,-126L40,-117M54,-126L52,-117'));
LUKIS.minyakapi = naikL('minyak', { '#17142a': '#3a0a1c', '#0c0a16': '#701028', '#3c3a5c': '#ff9030', '#7f7bb5': '#ff9030' },
  (c, t) => { const f = Math.sin(t * 9) * 3; for (const [x, y, s] of [[-32, -110, 1], [32, -110, 1], [-46, -60, .8], [48, -148, 1.1], [0, -56, .7]]) { c.save(); c.translate(x, y); c.scale(s, s); isi(c, '#d85a18', 'M-13,4C-16,-12-4,-16 0,-32C6,-16 16,-12 13,4Z'); bulat(c, '#ffc53d', 0, -3, 7, 9 + f * .5); c.restore(); } }, (c, t) => { const f = Math.sin(t * 8) * 3; isi(c, '#d85a18', 'M-26,-146C-32,-164-16,-166-14,-182C-4,-172-2,-176 2,-188C8,-174 14,-174 18,-180C18,-166 32,-162 26,-146C10,-158-10,-158-26,-146Z'); isi(c, '#ffc53d', 'M-16,-152C-14,-162-6,-164-2,-172C4,-164 14,-162 16,-152C6,-158-6,-158-16,-152Z'); });
LUKIS.toyolraja = naikL('toyol', { '#86b585': '#7d6bd0', '#6f9a72': '#52429b', '#98c795': '#b39df0', '#5f8a68': '#52429b', '#efe6d2': '#a81c34', '#ff4d57': '#ffc53d', '#3f6350': '#372a6b' },
  c => { isi(c, '#a81c34', 'M-24,-64C-46,-44-50,-20-54,2C-40,-4-34,2-28,-4L-20,-50ZM24,-64C46,-44 50,-20 54,2C40,-4 34,2 28,-4L20,-50Z'); garis(c, '#ffc53d', 4, 'M-24,-62C-8,-54 8,-54 24,-62'); for (const [x, y] of [[-40, -8], [-28, -4], [34, -5]]) { bulat(c, '#d69c2f', x, y, 9, 5); bulat(c, '#ffd966', x, y - 2, 7, 3.5); } }, c => mahkota(c, 0, -152, 1.15));
LUKIS.busut = naikL('jembalang', { '#6d4230': '#35875a', '#523023': '#184238', '#865440': '#5f8a68', '#4a2d24': '#6d3d28', '#ff7a45': '#ffc53d', '#ffb52e': '#dc3a48' },
  c => { isi(c, '#96603a', 'M-40,-60C-34,-92-22,-112 0,-116C22,-112 34,-92 40,-60C20,-70-20,-70-40,-60Z'); for (const [x, y] of [[-20, -84], [18, -90], [0, -100]]) bulat(c, '#47251c', x, y, 5); for (const x of [-52, 50]) { garis(c, '#f9e2b0', 5, `M${x},-8L${x},-24`); bulat(c, '#dc3a48', x, -26, 12, 7); bulat(c, '#ffffff', x - 4, -28, 2.4); bulat(c, '#ffffff', x + 5, -26, 2); } }, c => { garis(c, '#f9e2b0', 5, 'M-8,-102L-10,-116M12,-102L14,-112'); bulat(c, '#dc3a48', -10, -119, 12, 7); bulat(c, '#ffc53d', 14, -114, 9, 5); });
LUKIS.panglima = naikL('jerangkung', { '#8c2f55': '#12304a', '#7fe0c3': '#dc3a48', '#efe7cf': '#f9e2b0' },
  c => { isi(c, '#66627a', 'M-26,-100C-10,-92 10,-92 26,-100L22,-66C8,-58-8,-58-22,-66Z'); isi(c, '#9b98ac', 'M-22,-97C-14,-93-6,-92-2,-92L-2,-62C-10,-62-16,-64-19,-67Z'); for (const x of [-27, 27]) { bulat(c, '#ffc53d', x, -98, 11, 8); bulat(c, '#a81c34', x, -99, 6, 4); } isi(c, '#a81c34', 'M-24,-92C-44,-60-42,-30-50,-6L-32,-12L-22,-56Z'); garis(c, '#cfcbd8', 6, 'M50,-84L66,-150'); garis(c, '#ffc53d', 6, 'M42,-90L58,-84'); }, c => { isi(c, '#66627a', 'M-32,-136C-32,-172 32,-172 32,-136C16,-146-16,-146-32,-136Z'); isi(c, '#9b98ac', 'M-26,-142C-24,-162-8,-166 2,-164C-8,-158-12,-150-12,-145Z'); isi(c, '#dc3a48', 'M-4,-160C-14,-182 8,-192 22,-184C10,-180 10,-168 8,-160Z'); garis(c, '#ffc53d', 4, 'M-31,-137C-14,-146 14,-146 31,-137'); });
LUKIS.pelesitjelma = naikL('pelesit', { '#5fa85e': '#2a7fa0', '#74bd6a': '#5cc8ff', '#3f7a4c': '#12304a', '#c8e07a': '#b5f0ff', '#d9f7e6bb': '#e4dcff', '#7fbf9a': '#7d6bd0', '#ff5f6d': '#ffc53d' },
  (c, t) => { const s = Math.sin(t * 22) * .08; for (const [a, w] of [[-.5, '#b39df0'], [.15, '#e4dcff']]) pusing(c, 4, -80, a + s, () => { isi(c, w, 'M8,4C-14,-34-52,-52-92,-40C-72,-12-30,10 8,4Z'); garis(c, '#7d6bd0', 2.5, 'M2,0C-26,-16-56,-28-84,-36'); }); }, c => { garis(c, '#ffc53d', 4, 'M34,-104L26,-122L40,-112L48,-126L56,-112L70,-120L62,-104'); });

// Lukis hantu di (x, kaki y). o: {balik, bayang (siluet), purba, putih 0..1}
const _tmp = document.createElement('canvas'), _tc = _tmp.getContext('2d');
function lukisHantu(c, id, x, y, skala, t, o = {}) {
  if (skala < .02) return; // terlalu kecil untuk dilukis (semasa muncul atau lesap)
  const kelip = !o.bayang && (t % 4.2) > 4.05;
  const lukis = k => {
    const [b, h] = id.split('+');
    k.save(); LUKIS[b](k, t, kelip, h ? 1 : 0); k.restore();
    if (h) { const B = HANTU[b].kpl, K = HANTU[h].kpl, s = B[2] / K[2] * 1.12; k.save(); k.translate(B[0], B[1]); k.scale(s, s); k.translate(-K[0], -K[1]); LUKIS[h](k, t, kelip, 2); k.restore(); }
  };
  if (o.purba) {
    c.save(); c.translate(x, y - 80 * skala); c.globalCompositeOperation = 'lighter';
    const w = ELEMEN[spesis(id).e].warna, g = c.createRadialGradient(0, 0, 10, 0, 0, 125 * skala);
    g.addColorStop(0, w + '77'); g.addColorStop(1, w + '00'); c.fillStyle = g; c.fillRect(-130 * skala, -130 * skala, 260 * skala, 260 * skala); c.restore();
  }
  if (o.bayang || o.putih > 0) {
    const s = 2 * skala; _tmp.width = 220 * s; _tmp.height = 220 * s;
    _tc.setTransform(s, 0, 0, s, 110 * s, 195 * s); lukis(_tc);
    _tc.setTransform(1, 0, 0, 1, 0, 0); _tc.globalCompositeOperation = 'source-atop'; _tc.globalAlpha = o.bayang ? 1 : o.putih;
    _tc.fillStyle = o.bayang || '#fff'; _tc.fillRect(0, 0, _tmp.width, _tmp.height); _tc.globalAlpha = 1; _tc.globalCompositeOperation = 'source-over';
    c.save(); c.translate(x, y); if (o.balik) c.scale(-1, 1); c.drawImage(_tmp, -110 * skala, -195 * skala, 220 * skala, 220 * skala); c.restore();
  } else { c.save(); c.translate(x, y); c.scale(o.balik ? -skala : skala, skala); lukis(c); c.restore(); }
}
