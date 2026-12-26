// Pasang di skrin utama: service worker, tawaran pelayar, dan panduan ikut telefon pemain.
// Hanya untuk laman sendiri. Kalau fail ini tiada, game.js sembunyikan semua pasal pasang.
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}));
window.pasang = (() => {
  const ua = navigator.userAgent, KUNCI_P = 'mj8-pasang';
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  // Pelayar dalam app (TikTok, Instagram, Facebook dan lain-lain) tak boleh pasang
  const dalamApp = /FBAN|FBAV|FB_IAB|Instagram|musical_ly|BytedanceWebview|TikTok|WhatsApp|Line\/|Threads|Telegram/i.test(ua) || (android && /; wv\)/.test(ua)) || (ios && !/Safari\//.test(ua));
  const jenis = dalamApp ? 'app' : ios ? 'ios' : /SamsungBrowser/.test(ua) ? 'samsung' : android ? 'android' : 'komputer';
  const dariSkrin = () => navigator.standalone === true || ['fullscreen', 'standalone'].some(m => matchMedia(`(display-mode:${m})`).matches);
  const ingatP = v => { try { if (v === undefined) return localStorage.getItem(KUNCI_P) === '1'; v ? localStorage.setItem(KUNCI_P, '1') : localStorage.removeItem(KUNCI_P); } catch {} return false; };
  let tawaran = null, segar = () => {};
  addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); tawaran = ev; ingatP(false); segar(); }); // pelayar tawar = belum dipasang
  addEventListener('appinstalled', () => { tawaran = null; ingatP(true); segar(); });
  const LANGKAH = {
    app: ['Buka dalam pelayar sebenar dulu', ios
      ? ['Tekan butang kongsi atau tiga titik di tepi skrin.', 'Pilih <b>Open in Safari</b> atau <b>Open in browser</b>.', 'Di sana, tekan <b>Pasang di skrin utama</b> sekali lagi.']
      : ['Tekan tiga titik di penjuru atas.', 'Pilih <b>Open in Chrome</b> atau <b>Open in browser</b>.', 'Di sana, tekan <b>Pasang di skrin utama</b> sekali lagi.'], 'Kau tengah buka link ni dari dalam app lain, contohnya TikTok atau Instagram. App macam tu tak boleh pasang game. Kalau tak jumpa pilihan tu, salin link dan tampal dalam pelayar.'],
    ios: ['iPhone dan iPad', ['Buka game ni dalam <b>Safari</b>.', 'Tekan butang <b>Share</b>, kotak dengan anak panah ke atas. Kalau tak nampak, tekan tiga titik dulu.', 'Skrol ke bawah dan pilih <b>Add to Home Screen</b>.', 'Tekan <b>Add</b>.'], 'Dah ada simpanan? Salin <b>Kod simpanan</b> dulu. Di iPhone, game yang dipasang bermula dengan simpanan kosong, jadi tampal kod tu di sana.'],
    android: ['Android, guna Chrome', ['Tekan tiga titik <b>⋮</b> di atas kanan.', 'Pilih <b>Add to Home screen</b> atau <b>Install app</b>.', 'Tekan <b>Install</b>.'], 'Simpanan kau dalam Chrome ikut sekali.'],
    samsung: ['Samsung Internet', ['Tekan menu tiga garis <b>☰</b> di bawah.', 'Pilih <b>Add page to</b>, lepas tu <b>Home screen</b>.', 'Tekan <b>Add</b>.'], ''],
    komputer: ['Komputer', ['Buka game ni dalam <b>Chrome</b> atau <b>Edge</b>.', 'Tekan ikon pasang di hujung bar alamat.', 'Tekan <b>Install</b>.'], ''],
  };
  const kad = k => { const [n, l, nota] = LANGKAH[k]; return `<h3>${n}</h3><ol class="lk">${l.map(x => `<li>${x}</li>`).join('')}</ol>${nota ? `<p>${nota}</p>` : ''}`; };
  return {
    get perlu() { return !dariSkrin() && !ingatP(); },
    set segar(f) { segar = f; },
    // pulangkan true kalau pelayar dah tunjuk tawaran sendiri
    async tawar() { if (!tawaran) return false; const t = tawaran; tawaran = null; await t.prompt(); return true; },
    panduan: () => `<p>Letak game ni di skrin utama. Lepas tu tekan ikon Toyol je, terus main skrin penuh, dan boleh main tanpa internet.</p>${kad(jenis)}${jenis === 'app' ? '<div class="baris"><button id="pgS" class="m">Salin link</button></div>' : ''}<details class="lk"><summary>Guna telefon atau pelayar lain?</summary>${['android', 'samsung', 'ios', 'komputer'].filter(k => k !== jenis).map(kad).join('')}</details>`,
  };
})();
