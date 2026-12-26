// Malam Jumaat 8-bit: enjin game (jalan, lawan, tangkap, menu, simpan). Lukisan 3D ada dalam tiga.js.
import { buatTiga, gambar } from './tiga.js';
{
const $ = id => document.getElementById(id), kv = $('kv');
const rawak = (a, b) => a + Math.random() * (b - a), had = (v, a, b) => Math.max(a, Math.min(b, v));
const tunggu = ms => new Promise(r => setTimeout(r, ms * laju));
let cepat = false; try { cepat = localStorage.getItem('mj8-cepat') === '1'; } catch {}
let laju = cepat ? .5 : 1;
const selamat = s => String(s).replace(/[&<>"']/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[x]));
let W = 0, H = 0, masa = 0, mod = 'tajuk', G = null, L = null;

// ---------- hantu milik pemain ----------
// bk bakat 0..3 (stat lebih tinggi), kl berkilau (warna lain, sentiasa bakat 3)
const rupa = m => m.id + (m.kl ? '*' : '');
const buat = (id, lv, bk = 0, kl = false) => { const m = { id, lv, xp: 0, ut: 0, bk: kl ? 3 : bk }; if (kl) m.kl = 1; m.hp = maks(m); return m; };
const purba = m => m.lv >= 12;
const maks = m => Math.round((16 + m.lv * spesis(m.id).hp / 20) * (purba(m) ? 1.08 : 1) * (m.bos ? 1.35 : 1) * bakat(m));
const bakat = m => 1 + (m.bk || 0) * .04;
const nilai = (m, q) => (6 + m.lv * spesis(m.id)[q] / 25) * (purba(m) ? 1.08 : 1) * bakat(m);
const xpPerlu = lv => Math.round(8 + lv * lv * 3.1);
const jurusAda = m => spesis(m.id).jurus.filter(j => j[0] <= m.lv).map(j => j[1]);
const hidup = () => G.pasukan.filter(m => m.hp > 0);
const kira = () => SENARAI.filter(h => G.dex[h] === 2).length;
const lihat = (id, v) => { if (HANTU[id]) G.dex[id] = Math.max(G.dex[id] || 0, v); };
const adaB = k => k === 'balang' ? G.balang : G.bekas[k] || 0, tambahB = (k, n) => { if (k === 'balang') G.balang += n; else G.bekas[k] = adaB(k) + n; };
const jumB = () => Object.keys(BEKAS).reduce((a, k) => a + adaB(k), 0);

// ---------- simpan: dalam pelayar, dan dalam akaun kalau ada ----------
const KUNCI = 'malam-jumaat-8bit-1'; let awan = null, awanSedia = false, awanTunda = 0, awanSibuk = false;
const sah = g => g && g.v === 1 && Array.isArray(g.pasukan) && g.pasukan.length && [...g.pasukan, ...(g.almari || [])].every(m => m && typeof m.id === 'string' && m.id.split('+').every(x => HANTU[x]) && +m.lv > 0);
const baca = () => { try { const g = JSON.parse(localStorage.getItem(KUNCI)); return sah(g) ? g : null; } catch { return null; } };
let asalG = null; // simpanan sebenar, diketepikan masa latihan tutorial
function simpan() { if (!G || asalG) return; G.t = Date.now(); try { localStorage.setItem(KUNCI, JSON.stringify(G)); } catch {} if (awanSedia && !awanTunda) awanTunda = setTimeout(hantarAwan, 5000); }
async function hantarAwan() { awanTunda = 0; if (!awanSedia || awanSibuk || !G) return; awanSibuk = true; try { await awan.set({ data: JSON.stringify(asalG || G), t: (asalG || G).t }); } catch {} awanSibuk = false; }
async function bukaAwan() {
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return null;
    awan = db.doc('data/users/' + await user.id() + '/simpanan'); const s = await awan.get();
    if (s.metadata && s.metadata.fromCache && !s.exists) return null;
    let g = null; if (s.exists) { try { g = JSON.parse(s.data().data); } catch {} }
    return { g: sah(g) ? g : null };
  } catch { return null; }
}

// ---------- kod simpanan: pindah permainan ke tempat lain dengan salin dan tampal ----------
const kodSimpan = () => 'MJ8.' + btoa(JSON.stringify(G));
// Kod datang dari luar, jadi hanya nombor dan perkataan biasa diterima
const selamatS = v => v === null || typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' ? /^[\w+*. -]*$/.test(v) : Object.entries(v).every(([k, x]) => /^[\w+*. -]*$/.test(k) && selamatS(x)));
function bacaKod(t) { try { const g = JSON.parse(atob(String(t).replace(/\s/g, '').replace(/^MJ8\./, ''))); return selamatS(g) && sah(g) && [...g.pasukan, ...(g.almari || [])].every(m => Number.isFinite(m.lv) && Number.isFinite(m.hp)) ? g : null; } catch { return null; } }
function tabKod() {
  const el = helai('Kod simpanan'); el.innerHTML = `${G ? `<h3>Bawa keluar</h3><p>Salin kod ni, kemudian tampal dalam game di tempat lain. Hantu, barang dan cerita kau ikut sekali. Kod ni salinan masa sekarang sahaja.</p><textarea id="kodK" readonly rows="4" aria-label="Kod simpanan kau">${kodSimpan()}</textarea><div class="baris"><button id="kodS" class="m">Salin kod</button></div>` : ''}<h3>Masukkan kod</h3><p>Tampal kod dari tempat lama di sini.</p><textarea id="kodM" rows="4" placeholder="MJ8..." aria-label="Tampal kod simpanan"></textarea><p id="kodT" role="status"></p><div class="baris"><button id="kodB" class="m">Guna kod ni</button></div>`;
  if (G) $('kodS').onclick = async () => { const k = $('kodK'); let ok = false; try { await navigator.clipboard.writeText(k.value); ok = true; } catch { k.focus(); k.select(); try { ok = document.execCommand('copy'); } catch {} } roti(ok ? 'Kod dah disalin' : 'Tekan lama pada kod, lepas tu pilih Salin'); };
  let yakin = ''; $('kodB').onclick = () => { const t = $('kodM').value.trim(), g = bacaKod(t), p = $('kodT'); bunyi('pilih'); if (!g) { p.textContent = t ? 'Kod tak sah. Pastikan kau salin semuanya, dari MJ8 sampai huruf terakhir.' : 'Tampal kod dulu.'; return; }
    if ((G || baca()) && yakin !== t) { yakin = t; p.textContent = `Kod ni ada ${g.pasukan.length + (g.almari || []).length} hantu dan RM${g.duit || 0}. Permainan yang ada di sini akan diganti. Tekan sekali lagi kalau pasti.`; return; }
    tutupMenu(); hidupkanBunyi(); fasaLama = -1; masuk(g); simpan(); roti('Simpanan dah dipindahkan!'); };
}

// ---------- bunyi ----------
let ac = null, bisu = false, malam = null; try { bisu = localStorage.getItem('mj8-bisu') === '1'; } catch {}
function nada(f, d = .12, jenis = 'triangle', v = .12, lambat = 0, ke = 0) {
  if (!ac || bisu) return; const t = ac.currentTime + lambat, o = ac.createOscillator(), g = ac.createGain();
  o.type = jenis; o.frequency.setValueAtTime(f, t); if (ke) o.frequency.exponentialRampToValueAtTime(ke, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02);
}
const BUNYI = {
  pilih: () => nada(620, .06, 'square', .035), pukul: () => { nada(190, .16, 'sawtooth', .1, 0, 60); nada(90, .2, 'square', .08, 0, 40); }, kuat: () => { nada(300, .3, 'sawtooth', .13, 0, 45); nada(120, .4, 'square', .1, .04, 35); },
  jumpa: () => [330, 311, 294, 277, 440].forEach((f, i) => nada(f, .13, 'square', .05, i * .07)), tangkap: () => [392, 494, 587, 784, 988].forEach((f, i) => nada(f, .22, 'triangle', .13, i * .09)),
  lepas: () => nada(420, .3, 'triangle', .1, 0, 120), naik: () => [523, 659, 784, 1047].forEach((f, i) => nada(f, .2, 'triangle', .12, i * .08)), pulih: () => [440, 554, 659].forEach((f, i) => nada(f, .3, 'sine', .12, i * .1)),
  ultimate: () => { nada(70, .9, 'sawtooth', .14, 0, 420); [784, 740, 698].forEach((f, i) => nada(f, .25, 'square', .05, .5 + i * .1)); }, kalah: () => [392, 349, 311, 262].forEach((f, i) => nada(f, .35, 'triangle', .11, i * .18)),
};
const bunyi = n => BUNYI[n]();
function hidupkanBunyi() {
  if (ac) { ac.resume?.(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
mulaLagu();
}

// ---------- lagu: jadual awal ikut jam audio supaya rentak tak tersangkut ----------
const ingat = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };
let radio = ingat('mj8-radio') || 'ikut', kuatM = +(ingat('mj8-muzik') ?? 2), laguKini = '', senaraiKini = '', langkahL = 0, masaL = 0, desir = null, salurM = null; if (radio !== 'ikut' && radio !== 'rawak' && !LAGU[radio]) radio = 'ikut';
function senaraiLagu() { if (radio === 'rawak') return Object.keys(LAGU); if (radio !== 'ikut') return [radio]; if (mod === 'lawan' && L) return IKUT[L.jenis] || IKUT.liar; return IKUT[J(P.x, P.y)] || IKUT[wilayah(P.x, P.y)] || IKUT.kampung; }
function notBunyi(c, keluar, [j, n, p], t, dt) {
  const g = c.createGain(); g.gain.value = 0; g.connect(keluar);
  if (j === 's' || j === 'h') { if (!desir || desir.sampleRate !== c.sampleRate) { desir = c.createBuffer(1, c.sampleRate * .2, c.sampleRate); const d = desir.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { if (i % (j === 'h' ? 3 : 5) === 0) v = Math.random() * 2 - 1; d[i] = v; } }
    const b = c.createBufferSource(), pj = j === 's' ? .11 : .035; b.buffer = desir; if (j === 'h') b.playbackRate.value = 2.4; g.gain.setValueAtTime(j === 's' ? .05 : .014, t); g.gain.exponentialRampToValueAtTime(.0005, t + pj); b.connect(g); b.start(t); b.stop(t + pj + .01); return; }
  const o = c.createOscillator(), f = j === 'k' ? 150 : 220 * 2 ** (n / 12), pj = j === 'k' ? .13 : dt * p * .92, v = { m: .036, b: .075, p: .011, k: .13 }[j];
  o.type = j === 'k' ? 'sine' : j === 'b' ? 'triangle' : 'square'; o.frequency.setValueAtTime(f, t); if (j === 'k') o.frequency.exponentialRampToValueAtTime(42, t + pj);
  if (j === 'm' && p > 3) for (let q = .22; q < pj; q += .08) o.frequency.setValueAtTime(f * (Math.round(q / .08) % 2 ? 1.006 : .994), t + q);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); if (j === 'm') g.gain.linearRampToValueAtTime(v * .55, t + pj * .8); g.gain.linearRampToValueAtTime(.0001, t + pj); o.connect(g); o.start(t); o.stop(t + pj + .02);
}
function mulaLagu() {
  salurM = ac.createGain(); salurM.connect(ac.destination);
  malam = setInterval(() => {
    if (document.hidden || bisu || !kuatM || ac.state !== 'running') { salurM.gain.value = 0; masaL = 0; return; }
    const sn = senaraiLagu(), kunci = sn.join();
    if (kunci !== senaraiKini) { senaraiKini = kunci; laguKini = sn[radio === 'rawak' ? Math.random() * sn.length | 0 : 0]; langkahL = 0; if (masaL) { const lama = salurM; lama.gain.setTargetAtTime(0, ac.currentTime, .04); setTimeout(() => lama.disconnect(), 600); salurM = ac.createGain(); salurM.connect(ac.destination); } masaL = 0; tandaLagu(); }
    salurM.gain.value = [0, .5, 1][kuatM]; if (!masaL || masaL < ac.currentTime - .3) masaL = ac.currentTime + .08;
    while (masaL < ac.currentTime + .28) { const l = LAGU[laguKini], dt = l.t / 1000; for (const o of notLagu(l, langkahL)) notBunyi(ac, salurM, o, masaL, dt); masaL += dt;
      if (++langkahL >= 128) { langkahL = 0; if (sn.length > 1) { laguKini = radio === 'rawak' ? sn.filter(x => x !== laguKini)[Math.random() * (sn.length - 1) | 0] : sn[(sn.indexOf(laguKini) + 1) % sn.length]; tandaLagu(); } } }
  }, 60);
}
function tandaLagu() { document.querySelectorAll('[data-lg]').forEach(b => b.classList.toggle('main', b.dataset.lg === laguKini)); const n = $('laguN'); if (n) n.textContent = LAGU[laguKini]?.n || ''; }
function pilihRadio(r) { radio = r; ingat('mj8-radio', r); senaraiKini = ''; if (!kuatM) { kuatM = 2; ingat('mj8-muzik', 2); } if (bisu) { bisu = false; ingat('mj8-bisu', '0'); } hidupkanBunyi(); }

// ---------- kotak cakap ----------
let maju = null;
const MUKA = { 'Toyol Pencuri': 'toyol', 'Jembalang Busut': 'busut', 'Orang Minyak': 'minyak', 'Raja Toyol': 'toyolraja', 'Pocong Tua': 'pocongtua', 'Puaka Rimba': 'puaka' }, _muka = {};
const muka = n => { if (n in _muka) return _muka[n]; const o = orang.find(o => o.n === n); return _muka[n] = o ? T3.potret(o) : MUKA[n] ? gambar(MUKA[n]) : null; };
function cakap(nama, teks, pilihan) {
  return new Promise(r => {
    const k = $('kotak'); k.hidden = false; tekan(null);
    k.innerHTML = `<div class="${nama && muka(nama) ? 'mk' : ''}">${nama ? `<b>${selamat(nama)}</b>` : ''}<p>${selamat(teks)}</p><div class="p">${(pilihan || ['Teruskan']).map((p, i) => `<button data-i="${i}">${selamat(p)}</button>`).join('')}</div></div>`;
    const mk = nama && muka(nama); if (mk) { const q = document.createElement('canvas'); q.width = mk.width; q.height = mk.height; q.className = 'mk'; q.getContext('2d').drawImage(mk, 0, 0); k.firstChild.prepend(q); }
    const buka = Date.now(), tutup = i => { if (Date.now() - buka < 180) return; k.hidden = true; k.innerHTML = ''; maju = null; bunyi('pilih'); r(i); };
    k.querySelectorAll('button').forEach(b => b.onclick = () => tutup(+b.dataset.i)); if (!pilihan) maju = () => tutup(0); k.querySelector('button').focus({ preventScroll: true });
  });
}
let rotiT; const roti = t => { const r = $('roti'); r.textContent = t; r.classList.add('on'); clearTimeout(rotiT); rotiT = setTimeout(() => r.classList.remove('on'), 2200); };

// ---------- jalan ----------
const P = { x: 19, y: 22, px: 19, py: 22, arah: 'bawah', gerak: 0, dx: 0, dy: 0, langkah: 0, sela: 4 };
const ARAH = { atas: [0, -1], bawah: [0, 1], kiri: [-1, 0], kanan: [1, 0] };
let arahTekan = null, sibuk = false, kawasanKini = '';
let ketuk = null; // ketukan pantas tetap bergerak satu jubin
const tekan = a => { arahTekan = a; if (a || sibuk) ketuk = sibuk ? null : a; };
const boleh = (x, y) => !['#', 'w'].includes(J(x, y)) && !orang.some(o => o.x === x && o.y === y && !T3.suasana.sorok?.[o.id]) && !liar.some(h => h.tetap && h.x === x && h.y === y) && !(BOS.x === x && BOS.y === y);
function bukaPagar() { for (const y of PINTU.y) peta[y][PINTU.x] = '-'; const i = benda.findIndex(b => b.jenis === 'pintu'); if (i >= 0) benda.splice(i, 1); }
function depan() {
  const [dx, dy] = ARAH[P.arah], x = P.x + dx, y = P.y + dy, o = orang.find(o => o.x === x && o.y === y && !T3.suasana.sorok?.[o.id]); if (o) return { t: 'Cakap', f: () => sapa(o) };
  if (liar.some(h => h.tetap && h.x === x && h.y === y)) return { t: 'Cabar', f: () => cetus(q => q.hantu) };
  if (Math.abs(BOS.x - x) + Math.abs(BOS.y - y) === 0) return { t: 'Cabar', f: cabarBos };
  const b = benda.find(b => x >= b.x && x < b.x + b.w && y <= b.y && y > b.y - b.h);
  if (!b) return null; const bc = bendaC(b); if (bc) return bc;
  if (b.jenis === 'pintu') return { t: 'Buka', f: pagar }; if (b.jenis === 'kuali') return { t: 'Campur', f: bukaKuali };
  if (b.jenis === 'perigi') return { t: 'Turun', f: () => urus(gelombang) };
  if (b.jenis === 'kedai') return { t: 'Beli', f: bukaKedai }; if (b.jenis === 'nisan') return { t: 'Baca', f: () => urus(() => cakap('', 'Tulisannya dah pudar. Kau minta maaf dan undur perlahan.')) };
  return null;
}
async function urus(f) { if (sibuk) return; sibuk = true; tekan(null); if (mod === 'jalan') tutupTip(); try { await f(); } finally { sibuk = false; segarHud(); setTimeout(semakC, 120); } }

function rawatSemua() { [...G.pasukan, ...G.almari].forEach(m => m.hp = maks(m)); }
const sapa = o => urus(async () => {
  const d = [[0, 1, 'atas'], [0, -1, 'bawah'], [1, 0, 'kiri'], [-1, 0, 'kanan']].find(([x, y]) => P.x === o.x + x && P.y === o.y + y); if (d) o.arah = { atas: 'bawah', bawah: 'atas', kiri: 'kanan', kanan: 'kiri' }[d[2]];
  if (o.id === 'wan' && G.ajar) { await latihan(); return pesanAkhir(); }
  if (await cetus(q => q.orang === o.id, true)) return;
  if (o.id === 'wan') {
    rawatSemua(); bunyi('pulih');
    if (G.hari !== hariIni()) { const s = new Date(); s.setDate(s.getDate() - 1); G.turut = G.hari === `${s.getFullYear()}-${s.getMonth() + 1}-${s.getDate()}` ? (G.turut || 0) + 1 : 1; G.hari = hariIni(); const d = 20 + Math.min(G.turut, 7) * 5; G.duit += d; G.balang += 2; G.ubat++; const tj = G.turut % 7 === 0; if (tj) tambahB('tempayan', 1); simpan(); await cakap(o.n, `Hadiah hari ke-${G.turut}: RM${d}, 2 balang dan 1 penawar. Esok datang lagi.`); if (tj) await cakap(o.n, 'Cukup tujuh hari kau datang. Ambil Tempayan Lama ni. Pasti dapat tangkap, kecuali bos.'); { const hm = hantuMalam(); await cakap(o.n, `Hantu malam ni: ${HANTU[hm].n}. Peluang jumpa dia dua kali ganda di ${tempatH(hm)}, tak kira waktu dan cuaca.`); } }
    simpan();
    const v = await cakap(o.n, `Hantu kau dah segar semua. ${langkahC().h}`, ['Terima kasih', 'Nak tidur sekejap']); if (v) await tidur();
    if (G.pasukan.length + G.almari.length >= 3 && !G.tahuKuali) { G.tahuKuali = 1; await cakap(o.n, 'Satu lagi. Kuali hitam di tengah kampung tu boleh campur dua hantu jadi satu. Badan dari yang pertama, kepala dari yang kedua.'); }
  } else if (o.id === 'mat') { if (!G.c.f.sembangM) { G.c.f.sembangM = 1; await cakap(o.n, BUAL.mat(G)); } bukaKedai(); }
  else if (o.pasukan && G.kalah.includes(o.id) && lepasC(G, { kimi: 'kimi2', ros: 'ros', leman: 'leman1', samad: 'samad2' }[o.id])) { const i = await cakap(o.n, BUAL[o.id](G), ['Baiklah', 'Jom lawan lagi']); if (i && await cabarO(o.id, 1)) await cakap(o.n, 'Kau makin kuat. Rehat dulu, lepas ni kita cuba lagi.'); }
  else if (o.id === 'kimi' && lepasC(G, 'kimi2')) { const i = await cakap(o.n, 'Aku pun ada hantu tau! Nak lawan?', ['Jom', 'Nanti dulu']); if (!i && await cabarO('kimi')) await cakap(o.n, 'Kau tipu! Tak, kau tak tipu. Aku je yang lemah.'); }
  else await cakap(o.n, BUAL[o.id](G));
});
// Lawan orang kampung. ulang: lawan semula, duit separuh. Tahap mereka naik sikit ikut pemain.
const tahapC = lv => { const t = G.pasukan.map(m => m.lv), kuat = (Math.max(...t) + t.reduce((a, b) => a + b, 0) / t.length) / 2; return Math.max(lv, Math.min(lv + 8, Math.round(kuat) - 1)); };
async function cabarO(id, ulang) {
  const o = orang.find(o => o.id === id); if (!hidup().length) { await cakap(o.n, 'Hantu kau semua pengsan. Jumpa Tok Wan dulu.'); return false; }
  const h = await lawan({ musuh: o.pasukan.map(([h, lv]) => buat(h, tahapC(lv))), jenis: 'cabar', nama: o.n }); if (h !== 'menang') return false;
  if (!G.kalah.includes(id)) G.kalah.push(id); const d = ulang ? Math.round(o.duit / 2) : o.duit; G.duit += d; roti(`Dapat RM${d}`); simpan(); return true;
}
// ---------- Perigi Malam: lawan berderet, pilih satu ganjaran selepas setiap gelombang ----------
async function gelombang() {
  const i = await cakap('Perigi Malam', `Ada suara memanggil dari bawah. Lawan hantu satu demi satu, tenaga tak pulih sendiri. Rekod kau: gelombang ${G.rekod || 0}.`, ['Turun', 'Nanti dulu']); if (i) return; if (!hidup().length) return cakap('', 'Hantu kau semua pengsan. Jumpa Tok Wan dulu.');
  let n = 0, semangat = 1; const purata = Math.max(...G.pasukan.map(m => m.lv));
  for (;;) {
    n++; const bos = n % 5 === 0, gred = bos ? ['A', 'S'] : n < 4 ? ['C', 'D'] : n < 9 ? ['B', 'C'] : ['A', 'B'], calon = SENARAI.filter(h => gred.includes(HANTU[h].g) && !LEGENDA.includes(h)), m = buat(calon[Math.random() * calon.length | 0], Math.max(2, Math.round(purata - 2 + n * .55)), undiBakat(), Math.random() < 1 / 25); if (bos) { m.bos = 1; m.hp = maks(m); }
    const h = await lawan({ musuh: [m], jenis: 'gelombang', kawasan: 'k', semangat }); if (h === 'kalah') { n--; break; } if (n > (G.rekod || 0)) G.rekod = n;
    const ketua = hidup()[0], H = [['Pulih separuh tenaga', () => G.pasukan.forEach(m => m.hp = Math.min(maks(m), m.hp + Math.ceil(maks(m) / 2)))], [`Duit RM${15 + n * 5}`, () => G.duit += 15 + n * 5], ['3 Balang Kaca', () => G.balang += 3], ['Labu Sayong dan Buli-buli', () => { tambahB('sayong', 1); tambahB('buli', 1); }], ['2 penawar', () => G.ubat += 2], ['Semangat: serangan +12%', () => { semangat *= 1.12; }], [`${spesis(ketua.id).n} naik 1 tahap`, () => { const l = maks(ketua); ketua.lv = Math.min(50, ketua.lv + 1); ketua.hp += maks(ketua) - l; }]];
    const tiga = []; while (tiga.length < 3) { const q = H.splice(Math.random() * H.length | 0, 1)[0]; tiga.push(q); } if (bos) { tiga[1] = ['1 Tempayan Lama', () => tambahB('tempayan', 1)]; tiga[2] = ['Bakat +1 untuk ' + spesis(ketua.id).n, () => { ketua.bk = Math.min(3, (ketua.bk || 0) + 1); }]; }
    const v = await cakap(`Gelombang ${n} selesai`, G.c.s === 'perigi' && n >= 4 ? 'Cabaran Samad dah selesai! Kau boleh berhenti sekarang, atau pilih ganjaran dan terus turun.' : 'Pilih satu ganjaran, lepas tu turun lagi dalam.', [...tiga.map(q => q[0]), 'Berhenti dan naik']); if (v === 3) break; tiga[v][1](); bunyi('naik'); simpan();
  }
  rawatSemua(); simpan(); await cakap('Perigi Malam', n ? `Kau sampai gelombang ${n}. Rekod: ${G.rekod}. Hantu kau semua dah pulih.` : 'Cuba lagi bila hantu kau dah lebih kuat.');
}
const pagar = () => urus(async () => {
  await cakap('Papan tanda', 'HUTAN BULUH. Tali merah ni disimpul tujuh. Tulisan Atuk: "Jangan buka sebelum masanya."'); await cakap('', 'Simpulnya tak boleh dibuka. Tempat ni akan terbuka dalam Bab 8.');
});
const cabarBos = () => urus(async () => {
  if (!hidup().length) return cakap('', 'Hantu kau semua pengsan. Jangan berani sangat.');
  const i = await cakap('Puaka Rimba', G.tamat ? 'Kau lagi. Akar aku belum kering, budak.' : 'Siapa pijak akar aku? Tempayan dah pecah. Hantu semua dah jadi milik malam.', ['Lawan', 'Undur']); if (i) return;
  const b = buat('puaka', 13); b.bos = 1; b.hp = maks(b); const h = await lawan({ musuh: [b], jenis: 'bos' });
  if (h === 'menang' || h === 'tangkap') { const baru = !G.tamat; G.tamat = 1; if (baru) { G.duit += 200; tambahB('tempayan', 2); } simpan();
    if (baru) { await cakap('Tok Wan', 'Dari kampung pun aku dengar dia tumbang. Tempayan dah boleh ditutup balik.'); await cakap('Tok Wan', `Kau dah jadi pawang betul. Buku Hantu kau ada ${kira()} daripada ${SENARAI.length}. Ambil RM200 dan 2 Tempayan Lama ni, dan jalan elok-elok.`); } }
});

function langkahSelesai() {
  G.x = P.x; G.y = P.y; G.arah = P.arah; const j = J(P.x, P.y), k = KAWASAN[j], n = k ? k[0] : '';
  if (n && n !== kawasanKini) { const e = $('kawasan'); e.textContent = n; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 1500); } if (n || j === '-') kawasanKini = n;
  if (++P.langkah % 12 === 0) simpan(); segarHud();
  const w = LALUAN.find(q => q.x === P.x && q.y === P.y); if (w) return void urus(() => lalu(w)); if (!G.ajar && cetus(q => q.tempat && q.tempat[0] === P.x && q.tempat[1] === P.y || q.barang)) return; if (langgar()) return;
  if (k && !G.ajar) { G.rumput = (G.rumput || 0) + 1; if (G.rumput % 25 === 0) cobaJarang(j); } semakC();
}
// ---------- hantu berkeliaran: nampak dalam rumput, boleh dihendap dari belakang ----------
let liar = []; const PENAKUT = ['pelesit', 'toyol', 'jembalang', 'bajang'];
const hariIni = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const MALAM = ['mambang', 'pontianak', 'air', 'polong', 'langsuir', 'bangkit', 'penanggal']; const hantuMalam = () => MALAM[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % MALAM.length];
const undiBakat = () => { const r = Math.random(); return r < .5 ? 0 : r < .8 ? 1 : r < .95 ? 2 : 3; };
function lahir() {
  for (let c = 0; c < 14; c++) { const x = P.x + Math.round(rawak(-8, 8)), y = P.y + Math.round(rawak(-9, 9)), j = J(x, y), k = KAWASAN[j]; if (!k || Math.hypot(x - P.x, y - P.y) < 4 || liar.some(h => h.x === x && h.y === y)) continue;
    const e = Object.entries(k[3]); let r = Math.random() * e.reduce((s, q) => s + q[1], 0), id = e[0][0]; for (const [h, b] of e) if ((r -= b) <= 0) { id = h; break; }
    const pertama = !G.jumpa, lv = pertama ? 2 : Math.round(rawak(k[1], k[2])); if (pertama) id = 'pelesit'; liar.push({ m: buat(id, lv, undiBakat(), !pertama && Math.random() < 1 / 40), x, y, px: x, py: y, dx: 0, dy: 0, gerak: 0, arah: Object.keys(ARAH)[Math.random() * 4 | 0], j, sela: rawak(.3, 1.6), sedar: 0, f: Math.random() * 9 }); return; }
}
let lahirSela = 0;
function gerakLiar(dt) {
  if (sibuk) return; if ((lahirSela -= dt) < 0) { lahirSela = .7; liar = liar.filter(h => h.tetap || (h.jarang ? h.lama > 0 : Math.hypot(h.x - P.x, h.y - P.y) < 13)); if (liar.filter(h => !h.tetap).length < 6) lahir(); }
  for (const h of liar) {
    if (h.tetap) continue; if (h.jarang && (h.lama -= dt) <= 0) { roti(`${G.dex[h.m.id] ? HANTU[h.m.id].n : 'Hantu tu'} dah hilang. Cuba lagi, peluang kau makin naik.`); G.sial = (G.sial || 0) + 3; setTimeout(segarHud, 800); }
    const jx = P.x - h.x, jy = P.y - h.y, d = Math.hypot(jx, jy), [ax, ay] = ARAH[h.arah];
    if (!h.sedar && !G.ajar && d < 3.6 && P.gerak > 0 && jx * ax + jy * ay > d * .55 && !(P.lepas > 0)) { h.sedar = 4; h.sela = .45; nada(880, .09, 'square', .05); } if (h.sedar > 0) h.sedar = Math.max(0, h.sedar - dt);
    if (h.gerak > 0) { h.gerak = Math.max(0, h.gerak - dt / (h.sedar ? .3 : .55)); h.px = h.x - h.dx * h.gerak; h.py = h.y - h.dy * h.gerak; if (h.gerak > 0) continue; if (langgar()) return; }
    if ((h.sela -= dt) > 0) continue; let a;
    if (h.sedar) { const l = PENAKUT.includes(h.m.id) ? -1 : 1; a = Math.abs(jx) > Math.abs(jy) ? (jx * l > 0 ? 'kanan' : 'kiri') : jy * l > 0 ? 'bawah' : 'atas'; h.sela = .02; } else { a = Object.keys(ARAH)[Math.random() * 4 | 0]; h.sela = rawak(.5, 2.2); }
    h.arah = a; const [dx, dy] = ARAH[a], x = h.x + dx, y = h.y + dy; if (KAWASAN[J(x, y)] && !liar.some(q => q !== h && q.x === x && q.y === y) || (h.sedar && x === P.x && y === P.y)) { h.dx = dx; h.dy = dy; h.x = x; h.y = y; h.gerak = 1; } else if (h.sedar) h.sela = .3;
  }
}
function langgar() {
  if (sibuk || G.ajar || P.lepas > 0 || !hidup().length) return false; const h = liar.find(h => !h.tetap && h.x === P.x && h.y === P.y); if (!h) return false; liar = liar.filter(q => q !== h);
  const [ax, ay] = ARAH[h.arah], [bx, by] = ARAH[P.arah], hendap = !h.sedar && ax * bx + ay * by > 0; P.lepas = 2; urus(async () => { if (h.jarang) { G.sial = 0; G.c.f.jarang = 1; } if (await lawan({ musuh: [h.m], jenis: 'liar', kawasan: h.j, hendap, jarang: h.jarang }) !== 'kalah') cobaJarang(h.j); }); return true;
}
function gerakPemain(dt) {
  if (P.lepas > 0 && !sibuk) P.lepas -= dt;
  if (P.gerak > 0) {
    P.gerak = Math.max(0, P.gerak - dt / .19); P.fasa = (P.fasa || 0) + dt * 2.6; P.px = P.x - P.dx * P.gerak; P.py = P.y - P.dy * P.gerak;
    if (P.gerak > 0) return; langkahSelesai();
  }
  const mahu = arahTekan || ketuk; ketuk = null; if (sibuk || !mahu || mod !== 'jalan') return;
  const lama = P.arah; P.arah = mahu; const [dx, dy] = ARAH[P.arah];
  if (boleh(P.x + dx, P.y + dy)) { P.dx0 = P.x - P.jx; P.dy0 = P.y - P.jy; P.jx = P.x; P.jy = P.y; P.dx = dx; P.dy = dy; P.x += dx; P.y += dy; P.gerak = 1; } else if (lama !== P.arah) segarHud();
}
// ---------- waktu, hujan dan bulan ----------
// Satu malam ada tiga waktu, setiap waktu 4 minit masa berjalan. Hujan ditentukan oleh nombor waktu, jadi boleh diramal.
const WAKTU = ['Senja', 'Malam', 'Lewat malam'], FASA = 240;
const noF = () => Math.floor(G.jam / FASA), hujanF = n => { if (n < 2) return false; let h = Math.imul(n + 11, 2654435761); h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 13) >>> 0) / 4294967296 < .3; };
const keadaan = () => { const n = noF(); return { n, fasa: n % 3, malam: Math.floor(n / 3) + 1, hujan: hujanF(n), purnama: Math.floor(n / 3) % 3 === 2 }; };
const namaF = n => { const b = Math.floor(n / 3) - Math.floor(noF() / 3); return `${WAKTU[n % 3].toLowerCase()} ${b === 0 ? 'malam ni' : b === 1 ? 'malam esok' : `${b} malam lagi`}`; };
let fasaLama = -1;
function detik(dt) { if (sibuk || G.ajar) return; G.jam += dt; const n = noF(); if (n !== fasaLama) { const dulu = fasaLama; fasaLama = n; if (dulu >= 0) { const k = keadaan(); roti(`${WAKTU[k.fasa]}${k.hujan ? ', hujan turun' : ''}${k.purnama && k.fasa === 0 ? ', bulan penuh' : ''}`); } segarHud(); } }
async function ceritaJam() {
  const k = keadaan(); let h = k.n + 1; while (!hujanF(h)) h++; const p = k.purnama ? '' : ` Bulan penuh ${3 - (k.malam - 1) % 3 - 1 === 1 ? 'malam esok' : 'dua malam lagi'}.`;
  await cakap('Waktu dan cuaca', `Sekarang ${WAKTU[k.fasa].toLowerCase()}, malam ke-${k.malam}.${k.hujan ? ' Hujan tengah turun, hantu air suka.' : ''}${k.purnama ? ' Bulan penuh malam ni!' : p} Hujan seterusnya: ${namaF(h)}.`);
}
async function tidur() {
  const i = await cakap('Tidur', 'Nak bangun waktu apa? Hantu kau semua akan segar balik.', [...WAKTU, 'Tak jadi']); if (i === 3) return; await anim(400, p => T3.tabir(0, p)); let n = noF() + 1; while (n % 3 !== i) n++; G.jam = n * FASA; rawatSemua(); fasaLama = n; segarHud(); bunyi('pulih'); simpan(); await anim(400, p => T3.tabir(0, 1 - p)); const k = keadaan(); roti(`${WAKTU[k.fasa]}, malam ke-${k.malam}${k.hujan ? ', hujan' : ''}${k.purnama ? ', bulan penuh' : ''}`);
}

// ---------- hantu jarang: kesan dulu, baru dia muncul sekejap ----------
const kenaS = (s, k) => (!s.f || s.f.includes(k.fasa)) && (!s.h || k.hujan) && (!s.p || k.purnama);
const peluangJ = (id, k = keadaan(), s = {}) => { const hm = id === hantuMalam(); if (!hm && !kenaS(s, k)) return 0; const q = G.sial || 0, p = HANTU[id].g === 'A' ? .02 + q * .004 : .08 + q * .012; return Math.min(.6, p * (hm ? 2 : 1)); };
const tempatH = id => Object.values(KAWASAN).filter(k => k[3][id] || k[4][id]).map(k => k[0]).join(' dan ');
const teksS = s => [s.f && (s.f.length === 3 ? '' : `waktu ${s.f.map(f => WAKTU[f].toLowerCase()).join(' atau ')}`), s.h && 'masa hujan', s.p && 'malam bulan penuh'].filter(Boolean).join(', ') || 'bila-bila masa';
function cobaJarang(j, paksa) {
  const kw = KAWASAN[j]; if (!kw || G.ajar || !lepasC(G, 'tempayan') || liar.some(h => h.jarang)) return false; const k = keadaan(), c = Object.entries(kw[4]).map(([id, s]) => [id, peluangJ(id, k, s)]).filter(q => q[1] > 0); if (!c.length && !paksa) return false; G.sial = (G.sial || 0) + 1;
  const id = paksa || c.find(q => Math.random() < q[1])?.[0]; if (!id) return false;
  const t = []; for (let y = P.y - 7; y <= P.y + 7; y++) for (let x = P.x - 6; x <= P.x + 6; x++) { const d = Math.hypot(x - P.x, y - P.y); if (J(x, y) === j && d >= 3 && d < 7.5 && !liar.some(h => h.x === x && h.y === y)) t.push([x, y]); } if (!t.length) return false;
  const [x, y] = t[Math.random() * t.length | 0]; liar = liar.filter(h => h.tetap || Math.hypot(h.x - x, h.y - y) > 2).slice(-4); liar.push({ m: buat(id, Math.round(rawak(kw[1] + 1, kw[2] + 1)), undiBakat(), Math.random() < 1 / 20), x, y, px: x, py: y, dx: 0, dy: 0, gerak: 0, arah: 'bawah', j, sela: 1, sedar: 0, f: 0, jarang: 1, lama: 50 });
  lihat(id, 1); BUNYI.jumpa(); const e = $('kesan'); e.textContent = KESAN_J[id]; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 5200); setTimeout(() => { if (!sibuk) roti('Hantu jarang! Cari tanda seru kuning dalam rumput.'); }, 1600); segarHud(); return true;
}

// ---------- naik bentuk ----------
const bolehNaik = m => NAIK[m.id] && m.lv >= NAIK[m.id][1];
async function semakNaik() { for (const m of [...G.pasukan]) if (bolehNaik(m) && m.hp > 0 && m.tangguh !== m.lv) { const n = HANTU[m.id].n; await cakap('', `Eh! Badan ${n} bergetar. Dia nak naik bentuk!`); const i = await cakap('', `Biarkan ${n} berubah?`, ['Biarkan dia berubah', 'Jangan dulu']); if (i) { m.tangguh = m.lv + 2 > 50 ? 50 : m.lv; await cakap('', 'Dia bertenang semula. Kau boleh buat kemudian dari tab Hantu.'); simpan(); continue; } await naikBentuk(m); } }
async function naikBentuk(m) {
  const lama = rupa(m), n0 = HANTU[m.id].n, id = NAIK[m.id][0], k = $('naikK'), p = m.hp / maks(m); k.hidden = false; k.innerHTML = `<canvas width="52" height="50"></canvas><p>${n0} sedang berubah...</p>`; const c = k.firstChild.getContext('2d'), baru1 = id + (m.kl ? '*' : ''), gam = (r, h) => { c.clearRect(0, 0, 52, 50); c.drawImage(gambar(r, h), 0, 0, 52, 50); }; gam(lama); await tunggu(700);
  for (let i = 0; i < 14; i++) { gam(i % 2 ? baru1 : lama, true); nada(220 + i * 40, .09, 'square', .05); await tunggu(260 - i * 14); }
  m.id = id; m.hp = Math.max(1, Math.round(maks(m) * p)); delete m.tangguh; lihat(id, 2); G.c.f.naik = 1; gam(baru1); k.classList.add('siap'); k.querySelector('p').textContent = `${n0} jadi ${HANTU[id].n}!`; bunyi('tangkap'); simpan(); await tunggu(2200); k.hidden = true; k.classList.remove('siap'); await ajar('naik', 'Tok Wan'); segarHud();
}

// ---------- enjin cerita: baca urutan dari cerita.js ----------
const langkahC = () => CERITA.find(s => s.id === G.c.s);
// Senarai pencetus langkah sekarang yang belum siap
function tugas() { const s = langkahC(); if (s.set) return s.set.map((q, i) => ({ ...q, i, s })).filter(q => !(G.c.k >> q.i & 1)); return [{ ...s, i: -1, s }]; }
const titikB = id => { const b = benda.find(b => b.id === id); return b && [b.x + (b.w - 1) / 2, b.y]; };
function titik(q) {
  if (q.orang) { const o = orang.find(o => o.id === q.orang); return [o.x, o.y]; } if (q.benda) return titikB(q.benda); if (q.tempat) return q.tempat; if (q.hantu) return [q.hantu[1], q.hantu[2]]; if (q.ke) return q.id === 'bayang' && keadaan().fasa !== 2 ? titikB('rumahatuk') : q.ke;
  const dekat = a => a.sort((m, n) => Math.hypot(m[0] - P.x, m[1] - P.y) - Math.hypot(n[0] - P.x, n[1] - P.y))[0];
  if (q.barang) return dekat(q.barang.filter((_, i) => !(G.c.k >> i & 1)).map(b => [b.x, b.y])); if (q.bendaP) return (G.c.silap || 0) >= 2 ? titikB(q.bendaP[bit(G.c.k)]) : dekat(q.bendaP.filter(b => !nyala(b)).map(titikB)); if (q.hala) return dekat(Object.keys(q.hala).filter(o => (G.c.f.hala || {})[o] !== q.hala[o]).map(titikB)); return null;
}
const nyala = id => !!(G.c.f.api || {})[id];
// Ke mana anak panah patut tunjuk dari wilayah pemain sekarang
function arahkan(t) {
  if (!t) return null; const a = wilayah(P.x, P.y), b = wilayah(t[0], t[1]); if (a === b) return t; if (a === 'kampung') return MASUK[b].slice(0, 2).map((v, i) => v + (i && b === 'sawah' ? 1 : i && b === 'rumah' ? -1 : i && b === 'kdalam' ? -1 : 0)); const l = LALUAN.filter(q => wilayah(q.x, q.y) === a); return l.length ? [l[0].x, l[0].y] : null;
}
function sasarC() { const t = tugas().map(titik).filter(Boolean); if (!t.length) return null; const w = wilayah(P.x, P.y), sini = t.filter(q => wilayah(...q) === w); return (sini.length ? sini : t).sort((m, n) => Math.hypot(m[0] - P.x, m[1] - P.y) - Math.hypot(n[0] - P.x, n[1] - P.y))[0]; }
function matlamat() {
  if (G.ajar) return ['Jumpa Tok Wan', [16, 21]]; const j = liar.find(h => h.jarang); if (j && !sibuk) return ['Kejar hantu jarang!', [j.x, j.y]];
  const s = langkahC(), n = s.n ? ` (${s.n(G)})` : s.barang ? ` (${bit(G.c.k)}/${s.barang.length})` : s.bendaP ? ` (${bit(G.c.k)}/${s.bendaP.length})` : ''; return [s.m + n, arahkan(sasarC())];
}
function segarSuasana() {
  const S = T3.suasana, k = keadaan(), f = G.c.f, [, t] = matlamat(), tg = tugas(), wl = wilayah(P.x, P.y); S.fasa = k.fasa; S.hujan = k.hujan ? 1 : 0; S.purnama = k.purnama ? 1 : 0; S.api = f.api || {}; S.hala = f.hala || { oo1: 1, oo2: 2, oo3: 3 }; S.pintu2 = !!f.pintu2; S.sorok = { kimi: !!f.kimi };
  for (const x of [0, 1]) peta[PINTU2.y][PINTU2.x + x] = f.pintu2 ? '-' : '#';
  S.barang = tg.flatMap(q => q.barang ? q.barang.filter((_, i) => !(G.c.k >> i & 1)) : q.tempat && q.r ? [{ x: q.tempat[0], y: q.tempat[1], r: q.r }] : []).slice(0, 6);
  const h = G.ajar ? null : tg.find(q => q.hantu)?.hantu, ada = liar.find(q => q.tetap); if (!h && ada) liar = liar.filter(q => !q.tetap); else if (h && (!ada || ada.kunci !== h.join())) liar = [...liar.filter(q => !q.tetap && (q.x !== h[1] || q.y !== h[2])), { m: { id: h[0] }, x: h[1], y: h[2], px: h[1], py: h[2], arah: 'bawah', f: 0, sedar: 0, tetap: 1, kunci: h.join() }];
  const tinggi = t && (J(t[0] | 0, t[1] | 0) === '#' ? 2.2 : 1.9); S.tuju = t && !(t[0] === P.x && t[1] === P.y) ? [t[0], t[1], tinggi] : null; const e = $('jam'); e.innerHTML = `${WAKTU[k.fasa]}<small>${[k.hujan && 'Hujan', k.purnama && 'Bulan penuh'].filter(Boolean).join(', ') || 'Malam ke-' + k.malam}</small>`; e.dataset.f = k.fasa; if (fasaLama < 0) fasaLama = k.n; void wl;
}
async function ajar(k, siapa) { if (G.c.nota.includes(k)) return; G.c.nota.push(k); await cakap(siapa || 'Tok Wan', NOTA[k][1]); roti(`Nota baru: ${NOTA[k][0]}`); }
const NAMA_U = { rm: 'RM', balang: 'Balang Kaca', ubat: 'Penawar', ...Object.fromEntries(Object.keys(BEKAS).map(k => [k, BEKAS[k].n])) };
const teksU = u => Object.entries(u).map(([k, n]) => k === 'rm' ? `RM${n}` : `${n} ${NAMA_U[k]}`).join(', ');
function beriU(u) { for (const [k, n] of Object.entries(u)) k === 'rm' ? G.duit += n : k === 'ubat' ? G.ubat += n : tambahB(k, n); }
// Alat yang babak cerita boleh guna
const alat = () => ({ G, f: G.c.f, c: cakap, ajar, cabar: cabarO, gegar: () => { T3.gegar(.4); bunyi('kuat'); },
  beri: async u => { beriU(u); bunyi('naik'); await cakap('', `Kau dapat ${teksU(u)}.`); }, pantun: bacaPantun, gelap: async f => { await anim(500, p => T3.tabir(0, p)); let n = noF() + 1; while (n % 3 !== f) n++; G.jam = n * FASA; fasaLama = n; rawatSemua(); segarHud(); await tunggu(500); await anim(400, p => T3.tabir(0, 1 - p)); },
  lawan: async (p, intro) => { if (!hidup().length) { await cakap('', 'Hantu kau semua pengsan. Rawat dulu dengan penawar atau Tok Wan.'); return false; } const mu = p.map(([h, lv, b]) => { const m = buat(h, tahapC(lv)); if (b) { m.bos = 1; m.hp = maks(m); } return m; }); return await lawan({ musuh: mu, jenis: 'cerita', intro, kawasan: J(P.x, P.y) }) === 'menang'; } });
const bacaPantun = async () => { await cakap('Pantun Atuk', 'Dekat pintu tetamu disapa, dekat meja kopi terhidang.'); await cakap('Pantun Atuk', 'Yang retak tua jangan dilupa, di hujung dinding rahsia terpasang.'); };
// Cari pencetus yang sepadan dan jalankan babak dia. dalam: dipanggil dari dalam urus()
function cetus(cari, dalam) {
  if (G.ajar) return dalam ? Promise.resolve(false) : false; const q = tugas().find(cari); if (!q) return dalam ? Promise.resolve(false) : false;
  if (q.barang) { const i = q.barang.findIndex((b, i) => b.x === P.x && b.y === P.y && !(G.c.k >> i & 1)); if (i < 0) return dalam ? Promise.resolve(false) : false; urus(async () => { bunyi('naik'); const n = bit(G.c.k); G.c.k |= 1 << i; segarHud(); await cakap('', q.t[n]); if (bit(G.c.k) === q.barang.length) await siapC(q); simpan(); }); return true; }
  const jalan = () => siapC(q); return dalam ? jalan().then(() => true) : (urus(jalan), true);
}
async function siapC(q) {
  const s = q.s, r = q.f ? await q.f(alat()) : null; if (r === false || G.c.s !== s.id) return;
  if (q.i >= 0) { G.c.k |= 1 << q.i; simpan(); segarHud(); if (bit(G.c.k) < s.set.length) { bunyi('naik'); roti(`Misi: ${s.n(G)} siap`); return; } if (s.f && await s.f(alat()) === false) return; }
  await majuC();
}
async function majuC() {
  const s = langkahC(), n = CERITA[CERITA.indexOf(s) + 1]; if (!n) return; Object.assign(G.c, { s: n.id, k: 0, silap: 0 }); if (n.bendaP) G.c.f.api = {}; simpan(); bunyi('naik'); if (n.bab !== s.bab) await kadBab(n.bab); segarHud(); const m = $('misi'); m.classList.remove('baru'); void m.offsetWidth; m.classList.add('baru'); setTimeout(semakC, 300);
}
function semakC() { if (sibuk || mod !== 'jalan' || !G || G.ajar) return; const q = tugas().find(q => q.bila && q.bila(G, wilayah(P.x, P.y), keadaan(), P)); if (q) urus(() => siapC(q)); }
async function kadBab(n) { const k = $('babK'); k.hidden = false; k.innerHTML = `<small>Bab ${n}</small><b>${BAB[n][0]}</b><p>${BAB[n][1]}</p>`; bunyi('ultimate'); await tunggu(2600); k.hidden = true; }
// Benda dalam dunia yang ada kena-mengena dengan cerita
function bendaC(b) {
  const id = b.id, s = langkahC(), q = !G.ajar && tugas().find(q => q.benda === id); if (id && q) return { t: 'Periksa', f: () => cetus(x => x.benda === id) };
  if (b.jenis === 'lentera' || b.jenis === 'pelita') { const p = s.bendaP; if (p?.includes(id) && !nyala(id)) return { t: 'Periksa', f: () => urus(() => sumbu(s, id)) }; return { t: 'Tengok', f: () => urus(() => cakap('', nyala(id) ? 'Apinya biru dan tak panas.' : 'Sumbunya padam. Belum masanya.')) }; }
  if (b.jenis === 'sawahan') return { t: s.hala ? 'Pusing' : 'Tengok', f: () => urus(() => s.hala ? pusing1(s, id) : cakap('', lepasC(G, 'susun') ? 'Orang-orang jerami ni nampak lega.' : 'Orang-orang jerami. Matanya jahitan butang. Rasa macam dia pandang kau.')) };
  const T = { rumahatuk: ['Masuk', () => urus(() => G.c.f.rumah ? pindah('rumah') : cakap('', 'Rumah Atuk. Pintunya berkunci. Tok Wan mungkin ada kunci pendua.'))], gapura: ['Masuk', () => urus(() => G.c.f.kdalam ? pindah('kdalam') : cakap('', 'Gapura Kubur Dalam. Rantai besinya sejuk. Pawang Samad pandang kau.'))], tikar: ['Tidur', () => urus(tidur)], pantun: ['Baca', () => urus(bacaPantun)],
    pintu2: ['Ketuk', () => urus(() => cakap('', 'Pintu besi. Tak ada lubang kunci. Ada tulisan: "Adab dulu."'))], papan: ['Baca', () => urus(() => cakap('Papan tanda', 'Utara: Kubur Lama. Barat: Padang Lalang. Timur: Kebun Pisang. Selatan: Sawah Hujung.'))], limau: ['Tengok', () => urus(() => cakap('', 'Pokok limau purut. Durinya panjang.'))], busut: ['Tengok', () => urus(() => cakap('', lepasC(G, 'raja') ? 'Busut kosong. Ada resit di pintu dia.' : 'Busut besar. Kalau letak telinga, ada bunyi syiling.'))], tempayan: ['Tengok', () => urus(() => cakap('', 'Pecahan tempayan Atuk. Kesan cakar tu masih di sebelah dalam.'))], peti: ['Tengok', () => urus(() => cakap('', lepasC(G, 'peti') ? 'Peti Atuk dah kosong.' : 'Peti kayu besar. Tak boleh dibuka lagi.'))], meja: ['Tengok', () => urus(() => cakap('', 'Dua cawan kopi. Satu masih sejuk beku.'))], rumahwan: ['Ketuk', () => urus(() => cakap('', 'Tok Wan duduk di luar. Rumah dia bau minyak angin.'))], rumahkimi: ['Ketuk', () => urus(() => cakap('Mak Kimi', 'Kimi? Kalau jumpa budak tu, suruh dia balik makan.'))], rumahsom: ['Ketuk', () => urus(() => cakap('', 'Dari dalam ada bunyi kerbau mengeluh.'))] }[id];
  return T ? { t: T[0], f: T[1] } : null;
}
async function sumbu(s, id) {
  const i = await cakap('', s.t[id], ['Nyalakan', 'Jangan dulu']); if (i) return; const n = bit(G.c.k);
  if (s.bendaP[n] === id) { (G.c.f.api ||= {})[id] = 1; G.c.k = G.c.k << 1 | 1; nada(440 + n * 110, .3, 'triangle', .12); segarHud(); simpan(); if (n + 1 === s.bendaP.length) return siapC({ ...s, i: -1, s }); return roti(`Betul! ${n + 1} daripada ${s.bendaP.length}`); }
  G.c.f.api = {}; G.c.k = 0; G.c.silap = (G.c.silap || 0) + 1; bunyi('lepas'); segarHud(); simpan(); await cakap('', s.gagal); if (G.c.silap >= 2) await cakap('', s.bantu);
}
async function pusing1(s, id) {
  const h = G.c.f.hala ||= { oo1: 1, oo2: 2, oo3: 3 }; if (h[id] === s.hala[id]) return cakap('', 'Mata dia dah menyala. Yang ni dah betul.'); h[id] = (h[id] + 1) % 4; bunyi('pilih'); segarHud(); simpan(); const betul = h[id] === s.hala[id], A = ['bawah', 'kiri', 'atas', 'kanan'][h[id]];
  if (!betul) return roti(`Sekarang dia pandang ke ${A}.`); bunyi('naik'); await cakap('', `Dia pandang ke ${A}. Mata butang dia menyala kuning. Betul!`); if (Object.keys(s.hala).every(o => h[o] === s.hala[o])) await siapC({ ...s, i: -1, s });
}
// Pindah wilayah
const kePintu = (x, y, a) => { Object.assign(P, { x, y, px: x, py: y, jx: x, jy: y, dx: 0, dy: 0, dx0: 0, dy0: 0, arah: a, gerak: 0, lepas: 1.5 }); G.x = x; G.y = y; G.arah = a; };
async function ubahTempat(x, y, a) { await anim(260, p => T3.tabir(0, p)); liar = []; kePintu(x, y, a); const w = wilayah(x, y); kawasanKini = ''; for (let i = 0; i < 5; i++) lahir(); segarHud(); const e = $('kawasan'); e.textContent = NAMA_WIL[w]; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 1700); simpan(); await tunggu(120); await anim(260, p => T3.tabir(0, 1 - p)); setTimeout(semakC, 100); }
const pindah = w => { const [, , x, y] = MASUK[w]; return ubahTempat(x, y, 'atas'); };
async function lalu(w) {
  if (G.c.s === 'ketuk') { kePintu(P.x, P.y - 1, 'atas'); return cakap('', 'Pintu tak bergerak langsung. Hujan makin lebat. Baik kau tidur atas tikar dulu.'); }
  if (w.w === 'sawah' && !G.c.f.sawah) { kePintu(P.x, P.y - 1, 'atas'); return cakap('', 'Ada palang buluh di jalan ke Sawah Hujung. Tulisan: "Tutup sementara. Orang-orang tengah mengamuk. Tanya Cikgu Ros."'); } return ubahTempat(w.kx, w.ky, w.a);
}
// Tab Misi
function tabMisi() {
  const s = langkahC(), lv = Math.max(...G.pasukan.map(m => m.lv)), lg = CERITA.slice(0, CERITA.indexOf(s)).filter(q => q.r), mt = MINTA.filter(q => !G.c.f[q.id] && lepasC(G, q.b)), siap = q => { const [a, b] = q.n(G); return a >= b; }, bb = [...new Set(lg.map(q => q.bab))];
  const el = helai('Misi', TAB, 'Misi'); el.innerHTML = `<div class="ms"><small>Bab ${s.bab}: ${BAB[s.bab][0]}</small><h3>${matlamat()[0]}</h3><p>${s.h}</p>${s.thp ? `<p>Cadangan: hantu tahap ${s.thp} ke atas. <b class="${lv >= s.thp ? 'ok' : 'kr'}">Hantu terkuat kau tahap ${lv}.</b></p>` : ''}</div>
  <h3>Permintaan orang kampung</h3>${mt.length ? mt.map(q => { const [a, b] = q.n(G); return `<div class="barang"><div><b>${q.o}</b> (${Math.min(a, b)}/${b})<small class="fn">${q.t}</small><small>Ganjaran: ${teksU(q.u)}</small></div>${siap(q) ? `<button data-q="${q.id}" class="m">Ambil</button>` : ''}</div>`; }).join('') : '<p>Belum ada. Teruskan cerita, nanti ada yang minta tolong.</p>'}
  <h3>Cerita setakat ni</h3>${lg.length ? bb.map(b => `<p><b>Bab ${b}</b></p><ul class="lgc">${lg.filter(q => q.bab === b).map(q => `<li>${q.r}</li>`).join('')}</ul>`).join('') : '<p>Cerita kau baru bermula.</p>'}
  <h3>Nota yang kau dah belajar</h3>${G.c.nota.length ? G.c.nota.map(k => `<div class="el"><b>${NOTA[k][0]}</b><small>${NOTA[k][1]}</small></div>`).join('') : '<p>Belum ada nota.</p>'}`;
  el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = MINTA.find(q => q.id === b.dataset.q); G.c.f[q.id] = 1; beriU(q.u); bunyi('naik'); simpan(); roti(`Dapat ${teksU(q.u)}`); tabMisi(); }); ikat();
}
// Buku Hantu: di mana, bila, dan cara dapat
function tempatB(id) {
  const biasa = Object.values(KAWASAN).filter(k => k[3][id]), jr = Object.values(KAWASAN).filter(k => k[4][id]), k = keadaan(), r = [], dr = HANTU[id].dari;
  if (LEGENDA.includes(id)) r.push('Tak ada dalam rumput. Dia muncul dalam cerita, dalam bab akan datang.'); for (const q of biasa) r.push(`Selalu ada: ${q[0]}, tahap ${q[1]} hingga ${q[2]}.${q === KAWASAN.b && !G.pagar ? ' Tempat ni dibuka dalam Bab 8.' : ''}`);
  for (const q of jr) { const s = q[4][id], p = peluangJ(id, k, s); r.push(`Jarang: ${q[0]}, ${teksS(s)}. ${q === KAWASAN.b && !G.pagar ? 'Tempat ni dibuka dalam Bab 8.' : p ? `Sekarang boleh keluar, peluang ${Math.round(p * 100)}% setiap kali lawan di situ.` : 'Sekarang bukan masanya.'}`); }
  if (dr) r.push(`Naik bentuk daripada ${HANTU[dr].n} di tahap ${NAIK[dr][1]}.`); if (NAIK[id]) r.push(`Boleh naik bentuk di tahap ${NAIK[id][1]}.`); if (id === hantuMalam()) r.push('Hantu malam ni: peluang dua kali ganda, tak kira waktu dan cuaca.');
  return `<div class="tp"><b>Cara jumpa</b>${r.map(x => `<p>${x}</p>`).join('')}</div>`;
}
function segarHud() {
  if (!G) return; if (G.ajar) petuaJalan(); else tutupTip(); segarSuasana(); const [t, s] = matlamat(), lc = langkahC(); $('misiB').textContent = `Bab ${lc.bab}`; $('misiT').textContent = t; const a = $('misi').querySelector('svg'); a.style.display = s ? '' : 'none'; if (s) a.style.transform = `rotate(${Math.atan2(s[1] + .01 - P.y, s[0] - P.x) + Math.PI / 2}rad)`;
  $('duitT').textContent = 'RM' + G.duit; $('balangT').textContent = `${jumB()} bekas`; const d = depan(); $('aksi').disabled = !d; $('aksi').textContent = d ? d.t : 'Cakap';
}
function tunjuk(m) { mod = m; $('hud').hidden = $('kawal').hidden = m !== 'jalan'; $('lawan').hidden = m !== 'lawan'; $('tajuk').hidden = m !== 'tajuk'; if (m === 'jalan') T3.tutupTajuk(); if (m === 'jalan') segarHud(); }

// ---------- sambungan ke pelukis 3D ----------
let T3 = null; const ph = () => $('panel').offsetHeight;
const sisiL = o => o === L.A ? 'A' : 'B', warnaE = x => ELEMEN[x].warna;
// Tulisan terapung (jumlah sakit dan sebagainya) atas kanvas
function angka(o, t, w, besar) { const [x, y] = T3.unjur(sisiL(o), ph()), e = document.createElement('b'); e.className = 'apung' + (besar ? ' besar2' : ''); e.textContent = t; e.style.cssText = `left:${had(x + rawak(-12, 12), 40, W - 40)}px;top:${Math.max(70, y)}px;color:${w}`; $('lawan').append(e); setTimeout(() => e.remove(), 950); }
// Cop besar bila elemen kuat atau lemah
function cop(o, kuat) { const [x, y] = T3.unjur(sisiL(o), ph()), c = document.createElement('b'); c.className = 'cop ' + (kuat ? 'k' : 'l'); c.textContent = kuat ? 'BERKESAN!' : 'TAK KESAN'; c.style.cssText = `left:${had(x, 90, W - 90)}px;top:${Math.max(118, y + 44)}px`; $('lawan').append(c); setTimeout(() => c.remove(), 1150 * laju); }
function sepanduk(t, w) { const e = $('sepanduk'); e.textContent = t || ''; e.style.color = w || ''; e.classList.toggle('on', !!t); }
const anim = (ms, f) => new Promise(r => { const m = performance.now(); ms *= laju; const s = () => { const p = Math.min(1, (performance.now() - m) / ms); f(p); p < 1 ? requestAnimationFrame(s) : r(); }; s(); });

// ---------- logik lawan ----------
const log = t => { $('log').textContent = t; };
let langkau = null; const kata = async (t, ms = 950) => { log(t); await Promise.race([tunggu(ms), new Promise(r => langkau = r)]); langkau = null; };
// Ikon elemen 8x8 piksel
const IKON = {
  air: ['...##...', '...##...', '..####..', '..####..', '.######.', '.######.', '.######.', '..####..'],
  api: ['...#....', '...##...', '.#.###..', '.######.', '########', '###..###', '.#....#.', '..#..#..'],
  angin: ['.####...', '.....#..', '######..', '........', '########', '.......#', '####..#.', '...###..'],
  bayang: ['..####..', '.##.....', '##......', '##......', '##......', '##.....#', '.##...##', '..#####.'],
  tanah: ['........', '...#....', '..###...', '..####..', '.#####.#', '.#######', '########', '########'],
};
const ikon = x => `<svg class="ik" viewBox="0 0 8 8" aria-hidden="true"><path d="${IKON[x].map((b, y) => [...b].map((c, i) => c === '#' ? `M${i} ${y}h1v1h-1z` : '').join('')).join('')}"/></svg>`;
const lemahE = x => Object.keys(ELEMEN).find(k => ELEMEN[k].kuat === x);
const banding = x => `<div class="r bd">Kuat lawan ${e(ELEMEN[x].kuat)}</div><div class="r bd">Lemah pada ${e(lemahE(x))}</div>`;
const g = x => `<span class="g" style="background:${GRED[x]}">${x}</span>`, e = x => `<span class="e" style="background:${ELEMEN[x].warna}">${ikon(x)}${ELEMEN[x].nama}</span>`;
const bar = (v, m) => { const p = had(v / m * 100, 0, 100); return `<div class="bar ny"><i style="width:${p}%;background:${p > 50 ? '#54d17a' : p > 22 ? '#ffc53d' : '#ff5a5f'}"></i><b>${v}/${m}</b></div>`; };
const bintang = m => (m.kl ? '<span class="kl">Berkilau</span>' : '') + '<i class="bt"></i>'.repeat(m.bk || 0);
// Kesan elemen: muncul bila serangan kena kelemahan lawan
const KESAN = { air: ['Basah', 'Serangannya jadi lemah.'], api: ['Terbakar', 'Tenaganya susut setiap pusingan.'], angin: ['Tersibak', 'Pertahanannya terbuka.'], bayang: ['Seram', 'Kadang-kadang dia terkaku.'], tanah: ['Tertanam', 'Dia jadi perlahan dan hilang kuasa.'] };
const ada = (o, x) => o.ks && o.ks.e === x;
const lajuL = o => nilai(o.m, 'laju') * (ada(o, 'tanah') ? .5 : 1);
// Siapa serang dulu: ikut nombo laju yang dipaparkan, seri maksudnya kau dulu
const lajuP = o => Math.round(lajuL(o)), kauDulu = () => L.hendap || lajuP(L.A) >= lajuP(L.B);
function kad(o, el, saya) {
  const m = o.m, s = spesis(m.id); if (el.dataset.k !== rupa(m) + m.lv) { el.dataset.k = rupa(m) + m.lv; el.innerHTML = `<h3>${s.n}</h3><div class="r">${g(s.g)}<b>Tahap ${m.lv}</b>${e(s.e)}${bintang(m)}<span class="ks"></span></div>${saya ? '' : `<div class="r lm">Lemah: ${e(lemahE(s.e))}</div>`}<div class="bar ny"><i></i><b class="nh"></b></div><div class="bar t"><i></i></div>`; }
  const p = had(m.hp / maks(m) * 100, 0, 100), i = el.querySelectorAll('.bar i'); i[0].style.width = p + '%'; i[0].style.background = p > 50 ? '#54d17a' : p > 22 ? '#ffc53d' : '#ff5a5f'; i[1].style.width = m.ut + '%'; const q = el.querySelector('.ks'); q.textContent = o.ks ? KESAN[o.ks.e][0] : ''; q.style.color = o.ks ? warnaE(o.ks.e) : ''; el.querySelector('.nh').textContent = `${m.hp}/${maks(m)}`;
}
const segarKad = () => { kad(L.A, $('kadA'), true); kad(L.B, $('kadB')); };
const pihak = m => ({ m, x: 0, y: 0, z: 0, zoom: 1, putih: 0, pecah: 1, purba: purba(m) || m.bos, cd: {}, kebal: 0, takut: 0 });
const muncul = o => { T3.percik(sisiL(o), warnaE(spesis(o.m.id).e), 24); return anim(520, p => { o.pecah = 1 - p; o.putih = p < .8 ? 1 : 0; }); };
const lesap = o => anim(560, p => { o.pecah = p; o.putih = p < .25 ? 1 : 0; });

const kiraKuat = (j, a, b) => gandaan(j.e, spesis(b.m.id).e);
function kiraSakit(k, el, a, b) {
  const x = gandaan(el, spesis(b.m.id).e), kr = Math.random() < .06, d = k * .2 * nilai(a.m, 'atk') / nilai(b.m, 'def') * (1 + a.m.lv * .06) * x * rawak(.9, 1.1) * (kr ? 1.5 : 1) * (a.takut ? .65 : 1) * (a.m.bos ? .74 : 1) * (b.kebal ? .5 : 1) * (ada(a, 'air') ? .75 : 1) * (ada(b, 'angin') ? 1.3 : 1) * (a === L.A && L.semangat ? L.semangat : 1);
  return { d: Math.max(1, Math.round(d)), x, kr };
}
async function kena(a, b, k, el, besar) {
  const r = kiraSakit(k, el, a, b) ; b.m.hp = Math.max(L.jenis === 'latih' ? Math.ceil(maks(b.m) * (b === L.A ? .4 : .2)) : 0, b.m.hp - r.d); b.m.ut = Math.min(100, b.m.ut + 14); segarKad();
  bunyi(besar || r.x > 1 ? 'kuat' : 'pukul'); T3.percik(sisiL(b), warnaE(el), besar ? 40 : r.x > 1 ? 24 : 14, besar ? 4.4 : 3); T3.gegar(besar ? .28 : r.x > 1 || r.kr ? .16 : .07); angka(b, r.d, r.x > 1 ? '#ffc53d' : r.x < 1 ? '#a99fc4' : '#ffffff', r.x > 1 || r.kr || besar); if (r.x !== 1) cop(b, r.x > 1);
  await tunggu(besar || r.x > 1 ? 70 : 30); const u = b === L.A ? 1 : -1; await anim(besar ? 460 : 300, p => { b.putih = p < .3 && Math.floor(p * 20) % 2 === 0 ? 1 : 0; b.z = Math.sin(p * Math.PI) * .45 * u; b.x = Math.round(Math.sin(p * 26) * 2) * .06 * (1 - p); b.condong = Math.sin(p * Math.PI) * .22 * u; }); b.x = b.z = b.condong = b.putih = 0; return r;
}
async function guna(a, b, id) {
  const s = spesis(a.m.id), arah = a === L.A ? 1 : -1;
  if (id === 'ut') {
    a.m.ut = 0; segarKad(); log(`${s.n} lepaskan kuasa muktamad!`); bunyi('ultimate'); sepanduk(s.u + '!', warnaE(s.e)); let jum = 0;
    await T3.muktamad(L, sisiL(a), a.m.id, warnaE(s.e), anim, async () => { for (const [i, [el, k]] of (s.hibrid ? [[s.e, 52], [s.eu2, 52]] : [[s.e, 51], [s.e, 51]]).entries()) if (b.m.hp > 0) { if (s.hibrid && i) { sepanduk(s.u2 + '!', warnaE(el)); T3.peluru(sisiL(a), sisiL(b), warnaE(el), 40, .35); await tunggu(380); } jum += (await kena(a, b, k, el, true)).d; } });
    sepanduk(); return kata(`Jumlah sakit: ${jum}.`, 700);
  }
  const j = JURUS[id]; if (j.cd) a.cd[id] = j.cd + 1; log(`${s.n} guna ${j.n}!`); await tunggu(320);
  if (j.k) {
    const sA = sisiL(a), sB = sisiL(b), d = a === L.A ? [2.55, -3.6] : [-2.55, 3.6], rapat = ['lompat', 'terkam', 'cakar', 'gigit', 'cubit', 'galah', 'hentam', 'kepak'].includes(id);
    if (rapat) { await anim(120, p => { a.x = -d[0] * .06 * p; a.z = -d[1] * .06 * p; }); await anim(190, p => { const q = p * p; a.x = d[0] * .72 * q; a.z = d[1] * .72 * q; a.y = Math.sin(p * Math.PI) * (id === 'lompat' ? 1.5 : .5); }); a.y = 0; }
    else { await anim(170, p => { a.zoom = 1 + Math.sin(p * Math.PI) * .12; }); T3.peluru(sA, sB, warnaE(j.e), j.k > 60 ? 40 : 18, .3); await tunggu(270); }
    const pr = kena(a, b, j.k, j.e, j.k > 65); if (rapat) anim(260, p => { a.x = d[0] * .72 * (1 - p); a.z = d[1] * .72 * (1 - p); }).then(() => { a.x = a.z = 0; }); const r = await pr; a.m.ut = Math.min(100, a.m.ut + 20); segarKad();
    if (j.fx === 'sedut') { const h = Math.min(maks(a.m) - a.m.hp, Math.ceil(r.d / 2)); if (h > 0) { a.m.hp += h; angka(a, '+' + h, '#54d17a'); segarKad(); } }
    if (r.kr) await kata('Kena tepat!', 550); if (r.x > 1) { await kata(`Sangat berkesan! ${ELEMEN[j.e].nama} kuat lawan ${ELEMEN[spesis(b.m.id).e].nama}.`, 900); if (b.m.hp > 0 && !b.ks) { b.ks = { e: j.e, t: 3 }; if (j.e === 'tanah') b.m.ut = Math.max(0, b.m.ut - 30); segarKad(); await kata(`${KESAN[j.e][0]}! ${KESAN[j.e][1]}`, 1050); } } else if (r.x < 1) await kata(`Kurang berkesan. ${ELEMEN[j.e].nama} lemah lawan ${ELEMEN[spesis(b.m.id).e].nama}.`, 850);
  }
  if (b.m.hp > 0 && j.fx === 'takut') { b.takut = 3; await kata(`${spesis(b.m.id).n} ketakutan. Serangannya lemah sekejap.`); }
  if (j.fx === 'kebal') { a.kebal = 3; bunyi('pulih'); await kata(`${s.n} bertahan kuat.`); }
  if (j.fx === 'pulih') { const h = Math.min(maks(a.m) - a.m.hp, Math.round(maks(a.m) * .34)); a.m.hp += h; bunyi('pulih'); angka(a, '+' + h, '#54d17a'); segarKad(); await kata(`${s.n} pulih ${h} tenaga.`); }
}
function fikir(a, b) {
  if (a.m.ut >= 100 && (L.jenis !== 'liar' || Math.random() < .5)) return 'ut'; const s = jurusAda(a.m).filter(i => !(a.cd[i] > 0)); if (!s.length) return jurusAda(a.m)[0];
  const w = s.map(i => { const j = JURUS[i]; if (j.fx === 'pulih') return a.m.hp < maks(a.m) * .5 ? 60 : 0; if (j.fx === 'kebal') return a.kebal ? 0 : 16; return Math.pow(j.k * kiraKuat(j, a, b), L.jenis === 'liar' ? 1 : 1.7) * (j.fx === 'takut' && !b.takut ? 1.6 : 1) + 1; });
  let r = Math.random() * w.reduce((x, y) => x + y, 0); for (let i = 0; i < s.length; i++) if ((r -= w[i]) <= 0) return s[i]; return s[0];
}
// Papar butang dan pulangkan pilihan pemain
function pilih(html, sedia) { return new Promise(r => { const p = $('pilih'); p.innerHTML = html; p.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { bunyi('pilih'); p.innerHTML = ''; r(b.dataset.a); }); sedia?.(p, r); }); }
const bolehTangkap = () => L.jenis !== 'cabar' && L.jenis !== 'cerita' && !(L.jenis === 'gelombang' && (L.B.m.bos || 'SAB'.includes(spesis(L.B.m.id).g)));
async function giliran(paksa) {
  for (;;) {
    if (paksa) { const i = await pilihHantu(false); return ['tukar', i]; }
    const a = L.A, js = jurusAda(a.m); log(L.petua || `Apa ${spesis(a.m.id).n} patut buat?`); $('log').insertAdjacentHTML('beforeend', `<span class="dl ${kauDulu() ? 'k' : 'm'}">${kauDulu() ? 'Kau dulu' : 'Musuh dulu'}<small>${L.hendap ? 'Serang hendap' : `Laju ${lajuP(a)} lawan ${lajuP(L.B)}`}</small></span>`);
    const v = await pilih((a.m.ut >= 100 ? `<button class="ut" data-a="ut">${spesis(a.m.id).u}!<small>Sentiasa serang dulu</small></button>` : '') + js.map(i => { const j = JURUS[i], x = kiraKuat(j, a, L.B), cd = a.cd[i] || 0; return `<button class="jr${j.k && x > 1 ? ' kt' : j.k && x < 1 ? ' lh' : ''}" data-a="j:${i}" style="background:${ELEMEN[j.e].warna}" ${cd ? 'disabled' : ''}>${j.n}<small>${ikon(j.e)}${cd ? `Rehat ${cd} pusingan` : `<span class="en">${ELEMEN[j.e].nama} · </span>${j.k ? 'kuasa ' + j.k : j.d}`}${j.k && x !== 1 ? ` <em>${x > 1 ? 'KUAT!' : 'LEMAH'}</em>` : ''}</small></button>`; }).join('')
      + `<div class="b4"><button data-a="balang" ${!bolehTangkap() || !jumB() ? 'disabled' : ''}>Tangkap<small>${bolehTangkap() ? jumB() + ' bekas' : 'Tak boleh'}</small></button><button data-a="ubat" ${!G.ubat || a.m.hp >= maks(a.m) ? 'disabled' : ''}>Penawar<small>${G.ubat}</small></button><button data-a="tukar" ${hidup().length < 2 ? 'disabled' : ''}>Tukar</button><button data-a="lari" ${L.jenis !== 'liar' ? 'disabled' : ''}>Lari</button></div>`, L.jenis === 'latih' ? ajarGiliran : null);
    L.petua = null; if (v === 'tukar') { const i = await pilihHantu(true); if (i < 0) continue; return ['tukar', i]; } if (v === 'balang') { const k = L.jenis === 'latih' ? 'balang' : await pilihBekas(); if (!k) continue; return ['balang', k]; } if (v.startsWith('j:')) return ['jurus', v.slice(2)]; if (v === 'ut') return ['jurus', 'ut']; return [v];
  }
}
// Beri tahu hantu mana sesuai lawan musuh sekarang
const tandaT = x => { const y = spesis(L.B.m.id).e; return ELEMEN[x].kuat === y ? '<em>KUAT!</em>' : ELEMEN[y].kuat === x ? '<em class="l">LEMAH</em>' : ''; };
async function pilihHantu(batal) {
  log('Pilih hantu yang masuk.'); const v = await pilih(G.pasukan.map((m, i) => `<button data-a="${i}" ${m.hp <= 0 || m === L.A.m ? 'disabled' : ''}>${spesis(m.id).n}<small>Tahap ${m.lv} · ${m.hp}/${maks(m)} · ${ELEMEN[spesis(m.id).e].nama} ${tandaT(spesis(m.id).e)}</small></button>`).join('') + (batal ? '<button data-a="-1">Balik</button>' : '')); return +v;
}
// Pilih bekas: setiap satu tunjuk fungsi dan sama ada sesuai dengan hantu ini
const padan = (k, m, l) => { const b = BEKAS[k]; if (b.pasti && !m.bos) return ['PASTI!', '']; const x = b.g(m, l) / (b.v || 1); return x > 1.1 ? ['SESUAI', ''] : x < .95 ? ['SUSAH', 'l'] : null; };
async function pilihBekas() {
  const m = L.B.m, ks = Object.keys(BEKAS).filter(k => adaB(k) > 0); if (ks.length === 1) return ks[0]; log(`Nak guna bekas apa untuk ${spesis(m.id).n}?`);
  const v = await pilih(`<div class="bks">${ks.map(k => { const p = padan(k, m, L); return `<button data-a="${k}">${ikonB(k)}<span>${BEKAS[k].n} x${adaB(k)}${p ? ` <em class="${p[1]}">${p[0]}</em>` : ''}<small>${BEKAS[k].d}</small></span></button>`; }).join('')}</div><button data-a="-">Balik</button>`); return v === '-' ? null : v;
}
async function balingBalang(kb = 'balang') {
  const B = BEKAS[kb], pasti = B.pasti && !L.B.m.bos, m = L.B.m, p = m.hp / maks(m), lt = L.jenis === 'latih', lb = lt ? .5 : had((.1 + .46 * Math.pow(1 - p, 1.1)) / KADAR[spesis(m.id).g] * (L.hendap ? 1.3 : 1) * (siapKaji(m.id) ? 1.2 : 1) * B.g(m, L), .07, .7), mula = rawak(.05, .95 - lb), v = lt ? .75 : (1.0 + m.lv * .035 + (m.bos ? .15 : 0)) * (B.v || 1);
  tambahB(kb, -1); L.balang = { p: 0, j: kb }; log(pasti ? `${B.n} ni pasti dapat!` : p > .6 ? 'Dia kuat lagi, ruang hijau kecil. Tekan bila garis putih masuk!' : 'Tekan bila garis putih masuk ruang hijau!'); await anim(520, q => L.balang.p = q); await anim(240, q => { L.B.zoom = Math.max(.05, 1 - q); L.B.putih = 1; }); L.B.pecah = 1; L.B.zoom = 1; L.B.putih = 0; L.balang.isi = ELEMEN[spesis(m.id).e].warna; L.balang.goyang = 5;
  const kena = pasti ? (await tunggu(900), true) : await pilih(`<div id="tangkap"><div id="trek"><b style="left:${mula * 100}%;width:${lb * 100}%"></b><i id="jarum"></i></div><button id="tutup">Tutup sekarang!</button></div>`, (el, r) => {
    const t0 = performance.now(), had6 = 6500; let siap = false; const kini = () => { const f = ((performance.now() - t0) / 1000 * v) % 2; return f < 1 ? f : 2 - f; };
    const tamat = ok => { if (siap) return; siap = true; if (lt) tutupTip(); el.innerHTML = ''; r(ok); }; L.jarum = kini; L.ruang = [mula, mula + lb]; if (lt) tip('Garis putih bergerak ulang-alik. Tekan "Tutup sekarang!" bila dia dalam ruang hijau.', { atas: true });
    (function s() { if (siap) return; const j = $('jarum'); if (j) j.style.left = kini() * 100 + '%'; if (performance.now() - t0 > had6 && !lt) return tamat(false); requestAnimationFrame(s); })();
    $('tutup').onpointerdown = ev => { ev.preventDefault(); const k = kini(); tamat(k >= mula - .012 && k <= mula + lb + .012); }; $('tutup').onclick = () => { const k = kini(); tamat(k >= mula - .012 && k <= mula + lb + .012); };
  }); L.jarum = null;
  if (kena) { L.balang.goyang = 0; bunyi('tangkap'); T3.percik('B', '#ffc53d', 46, 3.6); await kata(`Dapat! ${spesis(m.id).n} dah masuk ${B.n.toLowerCase()}.`, 1500); return true; }
  L.balang.goyang = 12; await tunggu(300); L.balang = null; bunyi('lepas'); await muncul(L.B); await kata(`Alamak, ${spesis(m.id).n} terlepas!`); return false;
}
async function dapatXp(m, x) {
  m.xp += x; let naik = false; while (m.lv < 50 && m.xp >= xpPerlu(m.lv)) { m.xp -= xpPerlu(m.lv); const l = maks(m); m.lv++; m.hp += maks(m) - l; naik = true;
    bunyi('naik'); if (L.A.m === m) segarKad(); await kata(`${spesis(m.id).n} naik ke tahap ${m.lv}!`, 900); const j = spesis(m.id).jurus.find(j => j[0] === m.lv); if (j) await kata(`Dia belajar jurus ${JURUS[j[1]].n}!`, 1300); if (m.lv === 12) await kata(`${spesis(m.id).n} jadi purba. Auranya menyala!`, 1400); } return naik;
}
// Kajian Buku Hantu: tangkap 3 dan kalahkan 5 jenis yang sama
const KAJI = { t: 3, k: 5 }, siapKaji = id => { const q = G.kaji[id]; return !!q && q.t >= KAJI.t && q.k >= KAJI.k; };
function kaji(id, j) { if (!HANTU[id]) return; const dulu = siapKaji(id), q = G.kaji[id] ||= { t: 0, k: 0 }; q[j]++; if (!dulu && siapKaji(id)) { G.duit += 40; G.balang += 2; roti(`Kajian ${HANTU[id].n} siap! RM40 dan 2 balang.`); } }
async function ganjaran(kali) { const x = Math.round((10 + L.B.m.lv * (6 + Math.max(0, L.B.m.lv - 5) * .9)) * kali); await kata(`Pasukan kau dapat ${x} pengalaman.`, 750); for (const m of G.pasukan) if (m.hp > 0) await dapatXp(m, m === L.A.m ? x : Math.round(x / 2)); }
function masukPasukan(m) { delete m.bos; m.hp = Math.min(m.hp, maks(m)); m.ut = 0; if (G.pasukan.length < 4) { G.pasukan.push(m); return true; } G.almari.push(m); return false; }

async function lawan({ musuh, jenis, nama, kawasan, hendap, semangat, intro, jarang }) {
  bunyi('jumpa'); T3.bersih(); await anim(520, p => T3.tabir(0, p < .5 ? Math.abs(Math.sin(p * Math.PI * 4)) * .8 : (p - .5) * 2)); $('kadA').dataset.k = $('kadB').dataset.k = ''; $('pilih').innerHTML = '';
  L = { A: pihak(hidup()[0]), B: pihak(musuh[0]), jenis, kawasan, semangat, hendap, dt: 0, i: 0, ajar: 0 }; tunjuk('lawan'); segarKad(); T3.fokus('B', 1); anim(400, p => T3.tabir(0, 1 - p));
  let hasil = null; lihat(L.B.m.id, 1); await muncul(L.B); await kata(intro ? intro : jenis === 'cabar' ? `${nama} keluarkan ${spesis(L.B.m.id).n}!` : jarang ? `${spesis(L.B.m.id).n} gred ${spesis(L.B.m.id).g}! Jangan bagi dia lepas.` : jenis === 'bos' ? 'Tanah bergegar. Puaka Rimba bangun!' : `${spesis(L.B.m.id).n} muncul dari gelap!`, 1100); await anim(420, p => T3.fokus('B', 1 - p)); T3.fokus(null, 0); await muncul(L.A);
  if (hendap) { bunyi('kuat'); T3.gegar(.15); L.B.m.hp = Math.max(1, Math.round(L.B.m.hp * .8)); segarKad(); await kata('Serang hendap! Dia terkejut dan tak sempat balas.', 1300); }
  if (L.B.m.kl) await kata('Eh, warna dia lain. Hantu ni berkilau!', 1300);
  if (!G.jumpa) { G.jumpa = 1; L.petua = 'Jurus bertanda KUAT! paling sakit. Lemahkan dia, lepas tu tekan Tangkap.'; }
  while (!hasil) {
    const [t, v] = await giliran(); if (t === 'henti') { hasil = 'henti'; break; } const lawanJ = fikir(L.B, L.A); let langkahB = true;
    const serangB = async () => { if (L.hendap) { L.hendap = false; return; } if (ada(L.B, 'bayang') && Math.random() < .3) return kata(`${spesis(L.B.m.id).n} terkaku ketakutan.`); if (L.B.m.hp > 0 && L.A.m.hp > 0) await guna(L.B, L.A, lawanJ); };
    if (t === 'jurus') { const dulu = v === 'ut' || kauDulu(); const guna1 = async () => { if (ada(L.A, 'bayang') && Math.random() < .3) return kata(`${spesis(L.A.m.id).n} terkaku ketakutan.`); return guna(L.A, L.B, v); }; if (dulu) { await guna1(); await serangB(); } else { await serangB(); if (L.A.m.hp > 0) await guna1(); } langkahB = false; }
    else if (t === 'balang') { if (await balingBalang(v)) { hasil = 'tangkap'; if (jenis === 'latih') break; const m = L.B.m; const baru = G.dex[m.id] !== 2; lihat(m.id, 2); kaji(m.id, 't'); await ganjaran(.6); L.balang = null; const p = masukPasukan(m); await kata(p ? `${spesis(m.id).n} masuk pasukan kau.` : `Pasukan penuh. ${spesis(m.id).n} disimpan dalam almari.`, 1100); if (baru) await kata(`Buku Hantu: ${kira()} daripada ${SENARAI.length}.`, 1000); break; } }
    else if (t === 'ubat') { G.ubat--; const h = Math.min(maks(L.A.m) - L.A.m.hp, Math.round(maks(L.A.m) * .6)); L.A.m.hp += h; bunyi('pulih'); angka(L.A, '+' + h, '#54d17a'); segarKad(); await kata(`${spesis(L.A.m.id).n} minum penawar.`); }
    else if (t === 'tukar') { await lesap(L.A); L.A = pihak(G.pasukan[v]); segarKad(); await muncul(L.A); await kata(`Pergi, ${spesis(L.A.m.id).n}!`, 600); }
    else if (t === 'lari') { if (Math.random() < .6 + (nilai(L.A.m, 'laju') - nilai(L.B.m, 'laju')) * .02) { await kata('Kau cabut lari. Selamat!', 800); hasil = 'lari'; break; } await kata('Tak sempat lari!', 700); }
    if (langkahB) await serangB();
    for (const o of [L.A, L.B]) if (ada(o, 'api') && L.A.m.hp > 0 && L.B.m.hp > 0) { const d = Math.max(1, Math.round(maks(o.m) * .07)); o.m.hp = Math.max(L.jenis === 'latih' ? 1 : 0, o.m.hp - d); angka(o, d, '#ff9030'); T3.percik(sisiL(o), '#ff9030', 10, 1.6); segarKad(); await tunggu(420); }
    if (L.B.m.hp <= 0) { kaji(L.B.m.id, 'k'); await lesap(L.B); await kata(`${spesis(L.B.m.id).n} tewas!`, 700); await ganjaran(['cabar', 'bos', 'cerita'].includes(jenis) ? 1.5 : 1); if (jenis === 'liar') { const d = 4 + L.B.m.lv * 2; G.duit += d; await kata(`Dia tinggalkan RM${d}.`, 700); if (Math.random() < .15) { tambahB('kicap', 1); await kata('Kau jumpa sebiji botol kicap kosong!', 1000); } }
      if (++L.i < musuh.length) { L.B = pihak(musuh[L.i]); lihat(L.B.m.id, 1); segarKad(); await muncul(L.B); await kata(nama ? `${nama} keluarkan ${spesis(L.B.m.id).n}!` : `${spesis(L.B.m.id).n} pula mara!`); } else { hasil = 'menang'; break; } }
    if (L.A.m.hp <= 0) { await lesap(L.A); await kata(`${spesis(L.A.m.id).n} pengsan!`); if (!hidup().length) { hasil = 'kalah'; break; } const [, i] = await giliran(true); L.A = pihak(G.pasukan[i]); segarKad(); await muncul(L.A); }
    for (const o of [L.A, L.B]) { for (const k in o.cd) if (o.cd[k] > 0) o.cd[k]--; if (o.kebal) o.kebal--; if (o.takut) o.takut--; if (o.ks && --o.ks.t <= 0) o.ks = null; } segarKad();
  }
  if (hasil === 'kalah' && jenis === 'gelombang') { bunyi('kalah'); await kata('Pasukan kau tumbang. Kau ditarik naik dari perigi.', 1500); }
  else if (hasil === 'kalah') { bunyi('kalah'); const d = Math.floor(G.duit * .2); G.duit -= d; await kata(`Semua hantu kau pengsan. Kau lari balik dan tercicir RM${d}.`, 2000); rawatSemua(); Object.assign(P, { x: 16, y: 22, px: 16, py: 22, jx: 16, jy: 22, dx0: 0, dy0: 0, arah: 'atas', gerak: 0 }); G.x = 16; G.y = 22; }
  G.pasukan.forEach(m => m.ut = Math.min(m.ut, 60)); await anim(300, p => T3.tabir(0, p)); tunjuk('jalan'); anim(300, p => T3.tabir(0, 1 - p)); L = null; simpan(); if (hasil === 'kalah' && jenis !== 'gelombang') { liar = liar.filter(h => h.tetap); segarHud(); const t = langkahC().thp, l = Math.max(...G.pasukan.map(m => m.lv)); await cakap('Tok Wan', 'Bangun, cu. Hantu kau dah aku pulihkan. Lain kali tengok elemen lawan dulu.'); if (jenis === 'cerita' && t && l < t + 1) await cakap('Tok Wan', `Untuk lawan tu, elok hantu kau tahap ${t} ke atas. Lawan hantu liar dulu, lepas tu cuba balik.`); }
  if (jenis !== 'latih' && hasil !== 'kalah') await semakNaik(); return hasil;
}

// ---------- menu ----------
const kvH = (id, o = '') => `<canvas width="52" height="50" data-h="${id}" ${o}></canvas>`;
const ikat = () => { for (const k of $('isi').querySelectorAll('canvas[data-h]')) k.getContext('2d').drawImage(gambar(k.dataset.h, !!k.dataset.b), 0, 0); };
let tutupMenu = null;
function helai(tajuk, tab, kini) {
  $('helai').hidden = false; $('helai').innerHTML = `<header><h2>${tajuk}</h2><button id="tutupH">Tutup</button></header>${tab ? `<nav>${tab.map(([n]) => `<button ${n === kini ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</nav>` : ''}<div id="isi"></div>`;
  if (tab) [...$('helai').querySelectorAll('nav button')].forEach((b, i) => b.onclick = () => { bunyi('pilih'); tab[i][1](); }); tutupMenu = () => { $('helai').hidden = true; tutupMenu = null; sibuk = false; simpan(); segarHud(); }; $('tutupH').onclick = () => { bunyi('pilih'); tutupMenu(); }; sibuk = true; tekan(null); if (mod === 'jalan') tutupTip(); return $('isi');
}
const TAB = [['Misi', () => tabMisi()], ['Hantu', tabHantu], ['Buku', () => tabBuku()], ['Elemen', () => tabElemen()], ['Beg', tabBeg], ['Radio', () => tabRadio()], ['Bantuan', tabBantu]];
const petak = (m, i, t, ps) => `<button class="ptk" data-${t}="${i}" aria-pressed="${!!ps}">${g(spesis(m.id).g)}${kvH(rupa(m))}${spesis(m.id).n}<small>Tahap ${m.lv} ${'<i class="bt"></i>'.repeat(m.bk || 0)}</small>${bar(m.hp, maks(m))}</button>`;
let dipilih = 0;
function tabHantu() {
  const el = helai('Hantu aku', TAB, 'Hantu'), semua = [...G.pasukan, ...G.almari]; dipilih = had(dipilih, 0, semua.length - 1); const m = semua[dipilih], s = spesis(m.id), dlm = dipilih < G.pasukan.length;
  el.innerHTML = `<div class="info">${kvH(rupa(m))}<div><h3>${s.n}</h3><div class="r">${g(s.g)}<b>Tahap ${m.lv}</b>${e(s.e)}${bintang(m)}</div>${banding(s.e)}${[['Tenaga', m.hp, maks(m)], ['Serang', Math.round(nilai(m, 'atk')), 60], ['Tahan', Math.round(nilai(m, 'def')), 60], ['Laju', Math.round(nilai(m, 'laju')), 60], ['Naik', m.xp, xpPerlu(m.lv)]].map(([n, v, x], i) => `<div class="st">${n}<div class="bar"><i style="width:${had(v / x * 100, 0, 100)}%;background:${['#54d17a', '#ff7a45', '#5cc8ff', '#ffc53d', '#9a4dff'][i]}"></i></div>${v}</div>`).join('')}</div></div>
  <ul class="j">${s.jurus.map(([t, j]) => `<li>${e(JURUS[j].e)} ${JURUS[j].n} <small>${t > m.lv ? `buka di tahap ${t}` : JURUS[j].k ? 'kuasa ' + JURUS[j].k : JURUS[j].d}</small></li>`).join('')}<li><span class="e" style="background:var(--ungu);color:#fff">Muktamad</span> ${s.u}${s.u2 ? ' + ' + s.u2 : ''}</li></ul>
  <div class="baris">${dlm ? `<button id="b1" class="m" ${dipilih ? '' : 'disabled'}>Jadikan ketua</button><button id="b2" ${G.pasukan.length < 2 ? 'disabled' : ''}>Simpan dalam almari</button>` : `<button id="b3" class="m" ${G.pasukan.length > 3 ? 'disabled' : ''}>${G.pasukan.length > 3 ? 'Pasukan penuh' : 'Bawa dalam pasukan'}</button>`}<button id="b4" ${!G.ubat || m.hp >= maks(m) ? 'disabled' : ''}>Bagi penawar (${G.ubat})</button>${bolehNaik(m) ? `<button id="b5" class="m" style="background:var(--ungu)">Naik bentuk</button>` : ''}</div>${NAIK[m.id] && !bolehNaik(m) ? `<p>Boleh naik bentuk di tahap ${NAIK[m.id][1]}.</p>` : ''}
  <h3>Pasukan (${G.pasukan.length}/4)</h3><div class="grid">${G.pasukan.map((m, i) => petak(m, i, 'i', i === dipilih)).join('')}</div>${G.almari.length ? `<h3>Almari</h3><div class="grid">${G.almari.map((m, i) => petak(m, i + G.pasukan.length, 'i', i + G.pasukan.length === dipilih)).join('')}</div>` : ''}`;
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { dipilih = +b.dataset.i; bunyi('pilih'); tabHantu(); $('isi').scrollTop = 0; }); const k = (id, f) => { if ($(id)) $(id).onclick = () => { bunyi('pilih'); f(); simpan(); tabHantu(); }; };
  k('b1', () => { G.pasukan.splice(dipilih, 1); G.pasukan.unshift(m); dipilih = 0; }); k('b2', () => { G.pasukan.splice(dipilih, 1); G.almari.push(m); dipilih = 0; }); k('b3', () => { G.almari.splice(G.almari.indexOf(m), 1); G.pasukan.push(m); dipilih = G.pasukan.length - 1; }); if ($('b5')) $('b5').onclick = () => { tutupMenu(); urus(() => naikBentuk(m)); }; k('b4', () => { G.ubat--; m.hp = Math.min(maks(m), m.hp + Math.round(maks(m) * .6)); }); ikat();
}
function tabBuku(id) {
  const el = helai('Buku Hantu', TAB, 'Buku'); id ||= SENARAI.find(h => G.dex[h] === 2) || SENARAI[0]; const s = HANTU[id], d = G.dex[id] || 0;
  el.innerHTML = `<div class="info">${kvH(id, d ? '' : 'data-b="#120c26"')}<div><h3>${d ? s.n : 'Belum jumpa'}</h3><div class="r">${g(s.g)}${d ? e(s.e) : ''}<b>${d === 2 ? 'Dah tangkap' : d ? 'Pernah jumpa' : ''}</b></div><p style="margin:0">${d ? s.kisah : 'Kau kena jumpa dia dulu.'}</p></div></div>${d ? `<div class="bd2">${banding(s.e)}</div>` : ''}${tempatB(id)}<div class="st" style="grid-template-columns:110px 1fr 44px">Tangkap<div class="bar"><i style="width:${had((G.kaji[id]?.t || 0) / KAJI.t * 100, 0, 100)}%"></i></div>${Math.min(KAJI.t, G.kaji[id]?.t || 0)}/${KAJI.t}</div><div class="st" style="grid-template-columns:110px 1fr 44px">Kalahkan<div class="bar"><i style="width:${had((G.kaji[id]?.k || 0) / KAJI.k * 100, 0, 100)}%"></i></div>${Math.min(KAJI.k, G.kaji[id]?.k || 0)}/${KAJI.k}</div><p>${siapKaji(id) ? 'Kajian siap. Dia lebih senang ditangkap.' : 'Siapkan kajian untuk RM40, 2 balang, dan dia jadi lebih senang ditangkap.'}</p>
  <h3>${kira()} daripada ${SENARAI.length} dah tangkap</h3><div class="grid">${SENARAI.map(h => `<button class="ptk" data-d="${h}" aria-pressed="${h === id}">${g(HANTU[h].g)}${kvH(h, G.dex[h] ? '' : 'data-b="#120c26"')}${G.dex[h] ? HANTU[h].n : '???'}<small>${G.dex[h] === 2 ? 'Dah tangkap' : G.dex[h] ? 'Pernah jumpa' : 'Belum jumpa'}</small></button>`).join('')}</div>`;
  if (G.hibrid.length) el.insertAdjacentHTML('beforeend', `<h3>Hibrid yang kau dah buat</h3><div class="grid">${G.hibrid.map(h => `<div class="ptk">${g(spesis(h).g)}${kvH(h)}${spesis(h).n}</div>`).join('')}</div>`);
  el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { bunyi('pilih'); tabBuku(b.dataset.d); $('isi').scrollTop = 0; }); ikat();
}
function tabBeg() { helai('Beg', TAB, 'Beg').innerHTML = `<h3>Bekas kurung hantu</h3>${Object.keys(BEKAS).map(k => `<div class="barang bk${adaB(k) ? '' : ' xada'}">${ikonB(k)}<div><b>${BEKAS[k].n} x${adaB(k)}</b><small class="fn">${BEKAS[k].d}</small><small>${BEKAS[k].kisah}</small></div></div>`).join('')}<h3>Lain-lain</h3><div class="barang"><div><b>${G.ubat} penawar</b><small>Pulihkan 60% tenaga seekor hantu.</small></div></div><div class="barang"><div><b>RM${G.duit}</b><small>Dapat bila menang lawan.</small></div></div>`; ikat(); }
// Carta elemen: bulatan lima, anak panah tunjuk siapa kuat lawan siapa
function cartaE(musuh) {
  const cy = ['air', 'api', 'angin', 'bayang', 'tanah'], T = cy.map((_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [160 + Math.cos(a) * 104, 138 + Math.sin(a) * 100]; });
  const panah = cy.map((x, i) => { const [ax, ay] = T[i], [bx, by] = T[(i + 1) % 5], d = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / d, uy = (by - ay) / d, sx = ax + ux * 40, sy = ay + uy * 40, hx = bx - ux * 38, hy = by - uy * 38; return `<path d="M${sx} ${sy}L${hx - ux * 12} ${hy - uy * 12}" stroke="${warnaE(x)}" stroke-width="6"/><path d="M${hx} ${hy}L${hx - ux * 15 - uy * 11} ${hy - uy * 15 + ux * 11}L${hx - ux * 15 + uy * 11} ${hy - uy * 15 - ux * 11}z" fill="${warnaE(x)}"/>`; }).join('');
  const nod = cy.map((x, i) => `<g transform="translate(${T[i][0] - 32} ${T[i][1] - 30})"><path d="M0 0h64v60h-64z" fill="${warnaE(x)}" stroke="${x === musuh ? '#fff' : '#0b0718'}" stroke-width="5"/><svg x="18" y="7" width="28" height="28" viewBox="0 0 8 8">${ikon(x).match(/<path.*?>/)[0]}</svg><text x="32" y="53" text-anchor="middle">${ELEMEN[x].nama}</text></g>`).join('');
  return `<svg class="carta" viewBox="0 0 320 262" role="img" aria-label="Air kuat lawan Api, Api kuat lawan Angin, Angin kuat lawan Bayang, Bayang kuat lawan Tanah, Tanah kuat lawan Air">${panah}${nod}</svg><p>Ikut anak panah: elemen itu kuat lawan elemen yang ditunjuk. Serangan kuat sakit 1.6 kali ganda. Kalau terbalik, tinggal 0.6 sahaja.</p>`;
}
function tabElemen() {
  helai('Elemen', TAB, 'Elemen').innerHTML = `${cartaE()}${Object.keys(ELEMEN).map(k => `<div class="el"><div class="r">${e(k)} kuat lawan ${e(ELEMEN[k].kuat)}</div><small>${SENARAI.filter(h => HANTU[h].e === k).map(h => G.dex[h] ? HANTU[h].n : '???').join(', ')}</small><small>Kesan ${KESAN[k][0]}: ${KESAN[k][1].toLowerCase()}</small></div>`).join('')}`;
}
// Carta kecil masa lawan, tak ganggu giliran
function cartaLawan() {
  const m = spesis(L.B.m.id), k = $('cartaL'); k.innerHTML = `<div><h3>Carta elemen</h3>${cartaE(m.e)}<p>${m.n} ialah ${e(m.e)}, jadi guna jurus ${e(lemahE(m.e))}.</p><button class="besar">Balik lawan</button></div>`; k.hidden = false; k.querySelector('button').onclick = () => { bunyi('pilih'); k.hidden = true; };
}
$('cartaB').onclick = () => { if (L) { bunyi('pilih'); cartaLawan(); } };
function tabRadio() {
  const el = helai('Radio Tok Wan', TAB, 'Radio'), bt = (r, n, d) => `<button class="lg${r === laguKini ? ' main' : ''}" ${LAGU[r] ? `data-lg="${r}"` : ''} data-r="${r}" aria-pressed="${r === radio}"><span>${n}</span><small>${d}</small></button>`;
  el.innerHTML = `<p>Sedang main: <b id="laguN" style="color:var(--emas)">${LAGU[laguKini]?.n || 'tiada'}</b></p><div class="baris"><button id="lgS">Lagu sebelum</button><button id="lgL">Lagu seterusnya</button><button id="lgK">Muzik: ${['tutup', 'perlahan', 'biasa'][kuatM]}</button></div>
  <div class="lgs">${bt('ikut', 'Ikut tempat', 'Lagu bertukar ikut kawasan dan lawan')}${bt('rawak', 'Campur semua', 'Semua lagu bergilir secara rawak')}</div><h3>${Object.keys(LAGU).length} lagu</h3><div class="lgs">${Object.entries(LAGU).map(([k, l]) => bt(k, l.n, l.d)).join('')}</div>
  <h3>Radio Malaysia sebenar</h3><p>Siaran radio tak boleh dimainkan terus dalam game ni, jadi pautan ni buka laman rasmi di luar game.</p><div class="baris"><a class="pt" href="https://rtmklik.rtm.gov.my" target="_blank" rel="noopener">RTMKlik</a><a class="pt" href="https://syok.my" target="_blank" rel="noopener">SYOK</a></div>`;
  const pg = r => { bunyi('pilih'); pilihRadio(r); const y = $('isi').scrollTop; setTimeout(() => { if ($('laguN')) { tabRadio(); $('isi').scrollTop = y; } }, 120); }, gerak = n => { const k = Object.keys(LAGU); pg(k[(Math.max(0, k.indexOf(laguKini)) + n + k.length) % k.length]); };
  el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => pg(b.dataset.r)); $('lgS').onclick = () => gerak(-1); $('lgL').onclick = () => gerak(1); $('lgK').onclick = () => { kuatM = (kuatM + 2) % 3; ingat('mj8-muzik', kuatM); bunyi('pilih'); tabRadio(); };
}
// window.pasang datang dari pasang.js, hanya ada di laman sendiri (bukan dalam Claude)
async function tabPasang() {
  bunyi('pilih'); if (await window.pasang.tawar()) return;
  helai('Pasang game').innerHTML = window.pasang.panduan();
  if ($('pgS')) $('pgS').onclick = async () => { const u = location.origin + location.pathname; try { await navigator.clipboard.writeText(u); $('pgS').textContent = 'Dah disalin'; } catch { $('pgS').textContent = u; } };
}
function tabBantu() {
  const el = helai('Bantuan', TAB, 'Bantuan');
  el.innerHTML = `<h3>Serang hendap</h3><p>Hantu dalam rumput boleh nampak kau kalau kau lalu di depan muka dia. Langgar dia dari belakang untuk serangan percuma dan ruang hijau yang lebih besar.</p><h3>Bakat dan hantu berkilau</h3><p>Petak emas tanda bakat. Makin banyak, makin kuat. Hantu berkilau warnanya lain dan bakatnya penuh.</p><h3>Hantu jarang</h3><p>Hantu gred B dan A muncul selepas kesan pelik, bukan berjalan biasa dalam rumput. Buku Hantu tunjuk tempat, waktu dan cuaca untuk setiap hantu.</p><h3>Perigi Malam</h3><p>Lawan gelombang demi gelombang dan kejar rekod sendiri.</p><h3>Cara tangkap</h3><p>Lemahkan hantu liar dulu, lepas tu pilih bekas yang sesuai. Makin sikit tenaga dia, makin besar ruang hijau. Tekan "Tutup sekarang!" bila garis putih masuk ruang hijau.</p><h3>Kawalan</h3><p>Telefon: pad kiri untuk jalan, butang merah untuk cakap atau guna. Komputer: anak panah atau WASD, Enter untuk cakap, M untuk menu.</p><div class="baris"><button id="ulang" class="m">Main tutorial</button><button id="bs">Bunyi: ${bisu ? 'tutup' : 'buka'}</button></div><p>Permainan disimpan sendiri. Nak sambung di telefon atau laman lain? Guna kod simpanan.</p><div class="baris"><button id="kod">Kod simpanan</button></div>${window.pasang?.perlu ? `<h3>Pasang di skrin utama</h3><p>Buka game macam app biasa, skrin penuh, dan boleh main tanpa internet.</p><div class="baris"><button id="pgB">Tunjuk cara</button></div>` : ''}`; if ($('pgB')) $('pgB').onclick = tabPasang; $('kod').onclick = () => { bunyi('pilih'); tabKod(); };
  $('ulang').onclick = () => { bunyi('pilih'); tutupMenu(); urus(async () => { await latihan(); if (G.ajar) await pesanAkhir(); }); };
  $('bs').onclick = () => { bisu = !bisu; try { localStorage.setItem('mj8-bisu', bisu ? '1' : '0'); } catch {} tabBantu(); }; ikat();
}
function bukaKedai() {
  const siap = () => { const el = helai('Kedai Mat'); el.innerHTML = `<p>"Pilih bekas kena dengan hantu. Botol kicap tu aku dah basuh, jangan risau." Duit kau: <b style="color:var(--emas)">RM${G.duit}</b></p>${[...Object.entries(BEKAS).filter(([, b]) => b.rm).map(([k, b]) => [k, b.n, b.rm, b.d, adaB(k)]), ['ubat', 'Penawar', 12, 'Pulihkan 60% tenaga', G.ubat]].map(([k, n, h, d, a]) => `<div class="barang bk">${BEKAS[k] ? ikonB(k) : ''}<div><b>${n}</b> (ada ${a})<small>${d}</small></div><button data-k="${k}" data-h="${h}" ${G.duit < h ? 'disabled' : ''}>Beli RM${h}</button></div>`).join('')}`;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { G.duit -= +b.dataset.h; b.dataset.k === 'ubat' ? G.ubat++ : tambahB(b.dataset.k, 1); bunyi('naik'); simpan(); siap(); }); ikat(); }; setTimeout(siap, 0);
}
function bukaKuali() {
  if (sibuk) return; let badan = null, kepala = null;
  const lukis = () => {
    const y = $('isi')?.scrollTop || 0, el = helai('Kuali Hitam'), semua = [...G.pasukan, ...G.almari], asli = semua.filter(m => !m.id.includes('+')), id = badan && kepala ? badan.id + '+' + kepala.id : null;
    el.innerHTML = `<p>${asli.length < 2 ? 'Kau perlukan sekurang-kurangnya dua hantu yang belum dicampur.' : 'Pilih dua hantu: yang pertama jadi badan, yang kedua jadi kepala. Tekan sekali lagi untuk batal.'}</p>${id ? `<div class="info">${kvH(id)}<div><h3>${badan.id === kepala.id ? '' : spesis(id).n}</h3><div class="r">${g(spesis(id).g)}<b>Tahap ${Math.round((badan.lv + kepala.lv) / 2)}</b>${e(spesis(id).e)}</div><p style="margin:0">Muktamad: ${spesis(id).u} + ${spesis(id).u2}</p></div></div><p>${spesis(badan.id).n} dan ${spesis(kepala.id).n} akan hilang. Hibrid tak boleh dicampur lagi.</p><div class="baris"><button id="cmp" class="m" style="background:var(--ungu)">Campur jadi ${spesis(id).n}</button></div>` : ''}<div class="grid">${semua.map((m, i) => { const h = m.id.includes('+'); return `<button class="ptk" data-i="${i}" ${h ? 'disabled' : ''} aria-pressed="${m === badan || m === kepala}">${g(spesis(m.id).g)}${kvH(rupa(m))}${spesis(m.id).n}<small>${m === badan ? 'Badan' : m === kepala ? 'Kepala' : 'Tahap ' + m.lv}</small></button>`; }).join('')}</div>`;
    el.scrollTop = id ? 0 : y; el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { bunyi('pilih'); const m = semua[+b.dataset.i]; if (m === badan) { badan = kepala; kepala = null; } else if (m === kepala) kepala = null; else if (!badan) badan = m; else if (m.id === badan.id) return roti('Pilih dua jenis yang berlainan.'); else kepala = m; lukis(); });
    if ($('cmp')) $('cmp').onclick = async () => { $('cmp').disabled = true; const lv = Math.round((badan.lv + kepala.lv) / 2), h = buat(id, lv, Math.max(badan.bk || 0, kepala.bk || 0), !!(badan.kl || kepala.kl)), i = Math.max(0, Math.min(...[badan, kepala].map(m => { const k = G.pasukan.indexOf(m); return k < 0 ? 9 : k; }))); G.pasukan = G.pasukan.filter(m => m !== badan && m !== kepala); G.almari = G.almari.filter(m => m !== badan && m !== kepala); if (G.pasukan.length < 4) G.pasukan.splice(Math.min(i, G.pasukan.length), 0, h); else G.almari.push(h);
      if (!G.hibrid.includes(id)) G.hibrid.push(id); simpan(); bunyi('ultimate'); setTimeout(() => bunyi('tangkap'), 700 * laju); dipilih = [...G.pasukan, ...G.almari].indexOf(h); await tunggu(700); tabHantu(); roti(`${spesis(id).n} keluar dari kuali!`); }; ikat();
  }; lukis();
}

// ---------- tutorial: Tok Wan ajar sambil main ----------
// Kotak petua kecil. butang: tulisan butang terus (kosong kalau pemain kena buat sesuatu); langkau: fungsi langkau
function tip(teks, { butang, langkau, atas, pada, jalan } = {}) {
  tutupTip(); const t = $('tip'); t.className = jalan ? 'jln' : atas ? 'atas' : ''; t.hidden = false; for (const x of [].concat(pada || [])) x.classList.add('sorot');
  t.innerHTML = `<div><b>Tok Wan</b><p>${teks}</p>${butang || langkau ? `<div class="p">${butang ? `<button data-t="ok">${butang}</button>` : ''}${langkau ? '<button data-t="lk">Langkau tutorial</button>' : ''}</div>` : ''}</div>`;
  return new Promise(r => { const o = t.querySelector('[data-t=ok]'), l = t.querySelector('[data-t=lk]'); if (o) { o.onclick = () => { bunyi('pilih'); tutupTip(); r(true); }; o.focus({ preventScroll: true }); } if (l) l.onclick = () => { bunyi('pilih'); tutupTip(); langkau(); r(false); }; });
}
function tutupTip() { const t = $('tip'); if (t.hidden) return; t.hidden = true; t.innerHTML = ''; document.querySelectorAll('.sorot').forEach(x => x.classList.remove('sorot')); }
function petuaJalan() {
  if (sibuk || mod !== 'jalan') return tutupTip(); if (!$('tip').hidden) { $('aksi').classList.toggle('sorot', !$('aksi').disabled); return; }
  tip('Sini, cu! Guna pad di kiri untuk jalan. Berdiri depan aku, lepas tu tekan butang merah "Cakap".', { jalan: true, pada: pad, langkau: () => { delete G.ajar; simpan(); segarHud(); urus(pesanAkhir); } });
}
async function pesanAkhir() {
  delete G.ajar; simpan(); await cakap('Tok Wan', 'Kalau nyawa hantu kau tinggal sikit, guna Penawar atau jumpa aku. Aku rawat percuma.');
  if (G.c.s === 'tempayan' && !G.c.mula) { G.c.mula = 1; await cakap('Tok Wan', 'Sekarang dengar. Dua malam lepas tempayan Atuk kau pecah, dan Atuk kau hilang. Orang kampung semua tuduh dia.'); await cakap('Tok Wan', 'Tempayan tu ada di selatan perigi. Pergi tengok dengan mata kau sendiri. Ikut anak panah emas, dan tekan kotak misi di atas kalau lupa apa nak buat.'); await kadBab(1); } segarHud();
}
// Lawan latihan guna pasukan sementara, jadi simpanan sebenar tak berubah
async function latihan() {
  const ketua = G.pasukan[0].id.includes('+') ? 'pocong' : G.pasukan[0].id, musuh = { api: 'minyak', angin: 'pelesit', bayang: 'toyol', tanah: 'jembalang', air: 'air' }[ELEMEN[HANTU[ketua].e].kuat]; let h;
  await cakap('Tok Wan', `Mari berlatih. Aku lepaskan ${HANTU[musuh].n} jinak aku, kau cuba lawan dan tangkap dia.`); asalG = G;
  try { G = { ...asalG, ajar: 0, jumpa: 1, balang: 5, bekas: {}, ubat: 1, c: { ...asalG.c }, dex: {}, kaji: {}, almari: [], pasukan: [buat(ketua, 5)] }; h = await lawan({ musuh: [buat(musuh, 3)], jenis: 'latih', kawasan: 'l' }); } finally { G = asalG; asalG = null; tutupTip(); segarHud(); }
  if (h === 'tangkap') await cakap('Tok Wan', 'Pandai! Macam tu lah cara tangkap hantu. Yang ni aku simpan balik, kau cari yang lain di luar sana.'), await cakap('Tok Wan', 'Bekas ada enam jenis, fungsi lain-lain. Botol kicap untuk hantu lemah, tabung buluh untuk Bayang dan Angin. Tengok dalam Beg.');
}
async function ajarGiliran(p, r) {
  const butang = [...p.querySelectorAll('button')], a = L.A, b = L.B, s = spesis(b.m.id), n = spesis(a.m.id).n, q = x => $('lawan').querySelector(x), henti = () => { p.innerHTML = ''; r('henti'); };
  butang.forEach(x => x.disabled = true);
  const terang = (t, pada) => tip(t, { butang: 'Faham', langkau: henti, pada, atas: !!pada?.closest('#panel') }), buat1 = (t, x) => { x.disabled = false; return tip(t, { langkau: henti, pada: x, atas: true }); };
  if (L.ajar === 0) {
    L.ajar = 1; if (!await terang('Ini nyawa dia. Kalau sampai 0, dia tewas dan kau dapat pengalaman serta duit.', q('#kadB .ny'))) return;
    if (!await terang(`Setiap hantu ada elemen. ${s.n} lemah pada ${e(lemahE(s.e))}, jadi jurus elemen tu sakit 1.6 kali ganda.`, q('#kadB .lm'))) return;
    if (!await terang('Sini tunjuk siapa serang dulu. Hantu yang lebih laju jalan dulu.', q('.dl'))) return;
    buat1('Sekarang giliran kau. Tekan jurus yang bertanda KUAT!', q('.jr.kt'));
  } else if (L.ajar === 1) {
    L.ajar = 2; if (!await terang('Bagus! Bar ungu ni kuasa muktamad. Dia naik setiap kali kau serang atau kena serang. Aku penuhkan untuk kau.', q('#kadA .t'))) return;
    a.m.ut = 100; segarKad(); p.insertAdjacentHTML('afterbegin', `<button class="ut">${spesis(a.m.id).u}!<small>Sentiasa serang dulu</small></button>`); const u = p.firstChild; u.onclick = () => { bunyi('pilih'); p.innerHTML = ''; r('ut'); }; buat1(`Kuasa muktamad ${n} dah penuh. Tekan!`, u);
  } else {
    const lagi = L.ajar > 2; L.ajar = 3; G.balang = 5; b.m.hp = Math.min(b.m.hp, Math.ceil(maks(b.m) * .2)); segarKad();
    buat1(lagi ? 'Tak apa, cuba lagi. Tekan Tangkap.' : 'Nyawa dia dah sikit, jadi dia senang ditangkap. Jangan habiskan dia. Tekan Tangkap!', q('[data-a=balang]'));
  }
}

// ---------- mula ----------
let baruMula = false;
function masuk(g) {
  G = Object.assign({ v: 1, duit: 30, balang: 6, ubat: 2, almari: [], dex: {}, kalah: [], hibrid: [], kaji: {}, bekas: { kicap: 2, buluh: 1, sayong: 1, buli: 1, tempayan: 1 } }, g); const lama = !G.c; if (!G.c) { G.c = { s: 'tempayan', k: 0, f: {}, nota: [], log: [] }; if (kira() >= 5) G.pagar = 1; } G.jam ??= 0; liar = []; if (!langkahC()) G.c.s = 'bebas'; Object.assign(P, { x: G.x ?? 19, y: G.y ?? 22, arah: ARAH[G.arah] ? G.arah : 'bawah', gerak: 0, sela: 4 }); if (G.pagar) bukaPagar(); if (!boleh(P.x, P.y)) { P.x = 19; P.y = 22; } P.px = P.x; P.py = P.y; P.jx = P.x; P.jy = P.y; segarSuasana(); for (let i = 0; i < 5; i++) lahir(); sibuk = false; tunjuk('jalan'); if (lama && !baruMula) urus(async () => { await cakap('Tok Wan', 'Kau dah balik! Hantu dan barang kau semua aku jaga elok-elok. Tapi ada cerita baru.'); await pesanAkhir(); });
}
function baru() {
  let id = null; tunjuk('kosong'); const lukis = () => { const el = helai('Pilih hantu pertama'); $('tutupH').textContent = 'Balik'; $('tutupH').onclick = () => { $('helai').hidden = true; sibuk = false; tunjuk('tajuk'); };
    el.innerHTML = `<p>Kau balik kampung sebab Atuk tak angkat telefon tiga hari. Tempayan yang dia jaga dah pecah, hantu berkeliaran, dan dia hilang. Tok Wan ada tiga hantu jinak untuk kau. Pilih satu.</p><div class="mula3">${['pocong', 'bajang', 'minyak'].map(h => `<button class="ptk" data-h="${h}" aria-pressed="${h === id}">${g(HANTU[h].g)}${kvH(h)}${HANTU[h].n}${e(HANTU[h].e)}</button>`).join('')}</div>${id ? `<div class="bd2" style="margin-top:14px">${banding(HANTU[id].e)}</div><p style="margin-top:14px">${HANTU[id].kisah} ${{ pocong: 'Paling tahan kena pukul.', bajang: 'Paling laju dan paling kuat menyerang.', minyak: 'Seimbang, dan tak kalah laju.' }[id]}</p><button id="ok" class="besar" style="width:100%">Ambil ${HANTU[id].n}</button>` : ''}`;
    el.querySelectorAll('.mula3 [data-h]').forEach(b => { if (b.tagName === 'BUTTON') b.onclick = () => { id = b.dataset.h; bunyi('pilih'); lukis(); }; });
    if ($('ok')) $('ok').onclick = async () => { $('helai').hidden = true; baruMula = true; masuk({ pasukan: [buat(id, 5)], dex: { [id]: 2 } }); baruMula = false; simpan(); await urus(async () => { const v = await cakap('Tok Wan', `Elok pilihan kau. Jaga ${HANTU[id].n} tu macam adik sendiri. Dengan dia, kita cari Atuk kau. Nak aku ajar cara lawan dan tangkap hantu?`, ['Ajar aku', 'Dah tahu']); if (v) await pesanAkhir(); else { G.ajar = 1; simpan(); } }); }; ikat(); }; lukis();
}
async function mula(panas) {
  if (panas && sah(panas.g)) { masuk(panas.g); bukaAwan().then(r => { if (r) awanSedia = true; }); return; }
  let g = baca(); const b = $('mula'); const siap = () => { b.disabled = false; b.textContent = g ? 'Sambung main' : 'Mula main'; $('semula').hidden = !g; };
  b.onclick = () => { hidupkanBunyi(); bunyi('pilih'); g ? masuk(g) : baru(); }; let yakin = false; $('semula').onclick = () => { hidupkanBunyi(); if (!yakin) { yakin = true; $('semula').textContent = 'Pasti? Simpanan lama akan hilang. Tekan lagi.'; return; } baru(); };
  if (window.claude?.use) { const j = bukaAwan(); const r = await Promise.race([j, new Promise(r => setTimeout(() => r('lambat'), 5000))]); if (r === 'lambat') j.then(r => { if (r && (!r.g || (G && (r.g.t || 0) <= (g?.t || 0)))) awanSedia = true; }); else if (r) { awanSedia = true; if (r.g && (r.g.t || 0) > (g?.t || 0)) g = r.g; } }
  siap(); $('kodT0').hidden = false; $('kodT0').onclick = () => { hidupkanBunyi(); bunyi('pilih'); tabKod(); };
  if (window.pasang && $('pasang')) { const s = () => { $('pasang').hidden = !window.pasang.perlu; }; window.pasang.segar = s; s(); $('pasang').onclick = () => { hidupkanBunyi(); tabPasang(); }; }
}

// ---------- kawalan ----------
const pad = $('pad'); let jari = null;
const bacaPad = ev => { const r = pad.getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2; $('pad').querySelector('u').style.transform = `translate(${had(x * .5, -34, 34)}px,${had(y * .5, -34, 34)}px)`; tekan(Math.hypot(x, y) < 12 ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'kanan' : 'kiri') : y > 0 ? 'bawah' : 'atas'); };
const lepasPad = () => { jari = null; tekan(null); pad.querySelector('u').style.transform = ''; };
pad.onpointerdown = ev => { ev.preventDefault(); jari = ev.pointerId; try { pad.setPointerCapture(jari); } catch {} hidupkanBunyi(); bacaPad(ev); }; pad.onpointermove = ev => { if (ev.pointerId === jari) bacaPad(ev); }; pad.onpointerup = pad.onpointercancel = pad.onlostpointercapture = lepasPad;
$('aksi').onclick = () => { if (!sibuk && P.gerak === 0) depan()?.f(); }; $('menuB').onclick = () => { if (!sibuk) { bunyi('pilih'); tabHantu(); } }; $('misi').onclick = () => { if (!sibuk) { bunyi('pilih'); tabMisi(); } }; $('jam').onclick = () => { if (!sibuk && !G.ajar) { bunyi('pilih'); urus(ceritaJam); } };
$('panel').addEventListener('pointerdown', ev => { if (!ev.target.closest('button')) langkau?.(); }); kv.addEventListener('pointerdown', () => langkau?.()); $('kotak').addEventListener('click', ev => { if (ev.target === $('kotak') || !ev.target.closest('button')) maju?.(); });
const KEK = { ArrowUp: 'atas', w: 'atas', ArrowDown: 'bawah', s: 'bawah', ArrowLeft: 'kiri', a: 'kiri', ArrowRight: 'kanan', d: 'kanan' }; const ditekan = [];
addEventListener('keydown', ev => { if (ev.target.tagName === 'TEXTAREA') return; if (ev.ctrlKey || ev.metaKey || ev.altKey) return; const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key, a = KEK[k]; if (ev.repeat && (k === 'Enter' || k === ' ')) { ev.preventDefault(); return; }
  if (mod === 'jalan' && !sibuk) { if (a) { ev.preventDefault(); if (!ditekan.includes(k)) ditekan.push(k); tekan(a); hidupkanBunyi(); } else if (k === 'Enter' || k === ' ' || k === 'e') { ev.preventDefault(); $('aksi').click(); } else if (k === 'm') $('menuB').click(); }
  else if (k === 'Escape' && tutupMenu && mod === 'jalan') tutupMenu(); else if (mod === 'lawan' && $('cartaL').hidden && !$('tip').querySelector('[data-t=ok]') && /^[1-9]$/.test(k)) $('pilih').querySelectorAll('button:not(:disabled)')[+k - 1]?.click(); });
addEventListener('keyup', ev => { const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key, i = ditekan.indexOf(k); if (i >= 0) { ditekan.splice(i, 1); if (jari === null) tekan(ditekan.length && !sibuk ? KEK[ditekan.at(-1)] : null); } });
addEventListener('blur', () => { ditekan.length = 0; lepasPad(); }); addEventListener('contextmenu', ev => { if (ev.target.tagName !== 'TEXTAREA') ev.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { simpan(); if (awanSedia) hantarAwan(); } });
try { T3 = buatTiga(kv); } catch (e) { $('mula').textContent = 'Pelayar ni tak sokong 3D'; $('tajuk').querySelector('p').textContent = 'Cuba buka dalam Chrome yang terkini.'; throw e; } const ubah = () => { W = innerWidth; H = innerHeight; T3.saiz(W, H); }; const segarCepat = () => { $('cepat').textContent = cepat ? 'Laju x2' : 'Laju x1'; laju = cepat ? .5 : 1; }; $('cepat').onclick = () => { cepat = !cepat; try { localStorage.setItem('mj8-cepat', cepat ? '1' : '0'); } catch {} segarCepat(); }; segarCepat(); addEventListener('resize', ubah); ubah(); new ResizeObserver(() => document.documentElement.style.setProperty('--ph', (ph() || 250) + 'px')).observe($('panel'));

let akhir = performance.now();
function gelung() {
  requestAnimationFrame(gelung);
  const n = performance.now(), dt = Math.min(.05, (n - akhir) / 1000); akhir = n; masa += dt;
  if (!$('helai').hidden) return; if (mod === 'tajuk') T3.tajuk(masa); else if (mod === 'jalan') { gerakPemain(dt); gerakLiar(dt); detik(dt); T3.jalan(P, G, dt, masa, liar, G.pasukan.find(m => m.hp > 0)); } else if (mod === 'lawan' && L) T3.lawan(L, dt, masa, ph());
}
T3.tajuk(0); requestAnimationFrame(gelung); setTimeout(() => T3.panas(), 300);
window.uji = { matlamat, langkahC, sasarC, cobaJarang, majuC, semakC, naikBentuk, get sibuk() { return sibuk; }, notBunyi, get lagu() { return laguKini; }, get radio() { return radio; }, get G() { return G; }, get L() { return L; }, get mod() { return mod; }, P, peta, boleh, T3, get liar() { return liar; }, set liar(v) { liar = v; } };
const h = window.claude?.hot; h?.snapshot?.(() => ({ g: asalG || G })); h?.ready ? h.ready(d => mula(d)) : mula(h?.data);
}
