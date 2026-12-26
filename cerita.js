// Cerita "Siapa Pecahkan Tempayan?". Fail ni hanya teks dan urutan misi, enjinnya dalam game.js.
// Setiap langkah ada satu pencetus: orang (id), benda (id), tempat ([x,y]), hantu ([id,x,y]), barang ([{x,y,r}]) atau bila (G => boolean).
// set: beberapa pencetus yang boleh disiapkan ikut mana-mana susunan. f(m, i) pulangkan false kalau belum selesai.
// m misi pendek, h petunjuk penuh, ke [x,y] penunjuk arah kalau tiada pencetus bertempat, thp cadangan tahap, r ringkasan selepas siap
const BAB = { 1: ['Balik Kampung', 'Tempayan pecah, Atuk hilang'], 2: ['Mulut Orang', 'Semua orang nampak Atuk'], 3: ['Kubur Lama', 'Yang mati pun takut nak cerita'] };

// Nota yang pemain kumpul. Setiap satu diterangkan sekali sahaja, bila mula-mula perlu.
const NOTA = {
  hendap: ['Serang hendap', 'Hantu dalam rumput nampak ke depan sahaja. Langgar dia dari belakang, dia hilang giliran pertama dan 20% nyawa.'],
  gred: ['Gred hantu', 'D dan C selalu nampak dalam rumput. B jarang. A sangat jarang. S cuma ada dalam cerita.'],
  kesan: ['Kesan hantu jarang', 'Hantu gred B dan A tak berjalan macam biasa. Kau akan rasa kesan dia dulu, contohnya bau bunga. Lepas tu cari hantu yang ada tanda seru kuning, sebelum dia hilang.'],
  sial: ['Peluang makin naik', 'Setiap kali lawan hantu liar atau jalan dalam rumput, ada peluang hantu jarang keluar. Selagi dia tak keluar, peluang tu naik sikit demi sikit.'],
  masa: ['Senja, malam, lewat malam', 'Jam kecil di atas kanan tunjuk waktu. Ada hantu yang keluar waktu tertentu sahaja. Nak cepat, tidur atas tikar di rumah Atuk atau minta Tok Wan.'],
  hujan: ['Hujan', 'Bila hujan, hantu air naik ke darat. Tekan jam di atas kanan untuk tengok bila hujan seterusnya.'],
  purnama: ['Bulan penuh', 'Setiap malam ketiga bulan penuh. Ada hantu yang tunggu malam tu sahaja.'],
  naik: ['Naik bentuk', 'Sesetengah hantu boleh berubah jadi bentuk lebih kuat bila cukup tahap. Kau boleh tolak dulu dan buat kemudian dari tab Hantu.'],
  almari: ['Tukar pasukan', 'Pasukan muat empat ekor. Bawa elemen yang berlainan supaya selalu ada yang KUAT! lawan musuh.'],
  bos: ['Lawan bos', 'Bos tak boleh ditangkap. Bawa penawar, pilih elemen yang kuat lawan dia, dan simpan kuasa muktamad.'],
};

const CERITA = [
  // ==================== BAB 1 ====================
  { id: 'tempayan', bab: 1, m: 'Tengok tempayan pecah', h: 'Tempayan Atuk pecah di sebelah selatan perigi, tepi jalan besar. Berdiri depan dia dan tekan "Periksa".', benda: 'tempayan',
    r: 'Tempayan yang Atuk jaga 40 tahun dah pecah. Songkok Atuk ada di situ, tapi Atuk tak ada.',
    f: async m => {
      await m.c('', 'Tempayan besar ni terbelah dua. Tanah liat dia setebal tapak tangan. Bukan kerja kucing.');
      await m.c('', 'Ada songkok hitam atas tanah. Dalam dia tertulis nama Atuk, guna marker.');
      const i = await m.c('', 'Kau nak periksa bahagian mana dulu?', ['Pecahan tempayan', 'Tali pengikat']);
      if (i) await m.c('', 'Tali kuning pengikat penutup tu tak putus. Simpulnya dibuka elok-elok. Orang yang buka ni tahu cara.');
      await m.c('', 'Kau pusingkan satu pecahan. Ada kesan cakar, dalam-dalam.');
      await m.c('', 'Cakar tu di sebelah DALAM.');
      if (!i) await m.c('', 'Tali kuning pengikat penutup pula tak putus. Simpulnya dibuka elok-elok, macam orang buka bungkus nasi lemak.');
      await m.c('', 'Kau ambil songkok Atuk. Entah kenapa, dia masih suam.');
    } },
  { id: 'lapor1', bab: 1, m: 'Tunjuk songkok pada Tok Wan', h: 'Tok Wan ada depan rumah dia, di barat jalan besar.', orang: 'wan',
    r: 'Tempayan tu dicakar dari dalam. Tok Wan pucat bila dengar.',
    f: async m => {
      await m.c('Tok Wan', 'Songkok dia... mana kau jumpa ni?');
      await m.c('Tok Wan', 'Cakar dari dalam, tali dibuka dari luar. Maknanya ada yang nak keluar, dan ada yang tolong bukakan.');
      await m.c('Tok Wan', 'Orang kampung dah mula bercakap. Dia orang kata Atuk kau yang lepaskan semua hantu ni.', ['Atuk tak akan buat macam tu', 'Betul ke?']);
      await m.c('Tok Wan', 'Aku kenal dia 60 tahun. Dia ni takut dengan ayam. Tapi mulut orang mana boleh tutup dengan balang.');
      await m.c('Tok Wan', 'Kalau kau nak cari dia, kau perlukan lebih daripada seekor hantu. Pergi Padang Lalang, tangkap dua jenis dulu.');
      await m.ajar('hendap', 'Tok Wan'); await m.ajar('gred', 'Tok Wan'); await m.beri({ balang: 3, kicap: 2 });
    } },
  { id: 'dua', bab: 1, m: 'Tangkap 2 jenis hantu lagi', h: 'Masuk rumput tinggi di Padang Lalang, sebelah barat kampung. Lemahkan hantu sampai nyawa dia sikit, lepas tu tekan Tangkap. Pelesit, Toyol dan Jembalang senang ditangkap.', ke: [8, 26], thp: 5,
    bila: G => m_kira(G) >= 3, n: G => `${Math.min(2, Math.max(0, m_kira(G) - 1))}/2`,
    r: 'Kau dah ada pasukan kecil sendiri.',
    f: async m => { await m.c('', 'Tiga jenis hantu dalam tangan. Tiba-tiba ada suara budak menjerit dari tepi padang.'); await m.c('Kimi', 'WOI! Siapa curi tabung ayam aku!'); await m.ajar('almari', 'Tok Wan'); } },
  { id: 'kimi1', bab: 1, m: 'Tanya Kimi kenapa dia menjerit', h: 'Kimi berdiri di hujung jalan barat, tepi Padang Lalang.', orang: 'kimi',
    r: 'Tabung ayam Kimi kena curi. Pencuri tu tinggalkan guli.',
    f: async m => {
      await m.c('Kimi', 'Tabung ayam aku hilang! RM4.30, kau tahu tak! Aku kumpul dari raya tahun lepas!');
      await m.c('Kimi', 'Aku nampak dia lari. Kecil, botak, tak pakai baju. Aku ingat adik aku, tapi aku mana ada adik.', ['Itu toyol', 'Kau kena belanja aku']);
      await m.c('Kimi', 'Poket dia bocor. Guli dia jatuh sepanjang jalan. Kau ikut guli tu, mesti jumpa.');
      await m.c('Kimi', 'Aku nak ikut, tapi, er, aku kena jaga jalan ni.');
    } },
  { id: 'guli', bab: 1, m: 'Kutip 3 guli dalam lalang', h: 'Guli biru berkilau atas rumput di Padang Lalang. Pijak je untuk kutip. Anak panah tunjuk yang paling dekat.', barang: [{ x: 5, y: 20, r: 'guli' }, { x: 7, y: 26, r: 'guli' }, { x: 4, y: 30, r: 'guli' }],
    t: ['Sebiji guli. Melekit. Bau gula-gula asam.', 'Guli kedua. Ada tapak kaki kecil menghala ke selatan, jari dia ada empat.', 'Guli ketiga, atas secebis kertas buku latihan.'],
    r: 'Guli membawa kau ke hujung padang.',
    f: async m => { await m.c('Kertas lusuh', 'SENARAI KERJA. 1. Curi tabung ayam. 2. Curi kasut sebelah. 3. JANGAN CERITA PASAL MALAM TU.'); await m.c('', 'Nombor tiga digaris dua kali. Dari belakang pokok di hujung padang ada bunyi orang mengira syiling.'); } },
  { id: 'toyol', bab: 1, m: 'Tangkap pencuri tabung', h: 'Toyol tu menyorok di hujung selatan Padang Lalang. Toyol elemen Bayang, jadi jurus Angin paling sakit. Kalau kalah, rawat dengan Tok Wan dan cuba lagi.', hantu: ['toyol', 10, 30], thp: 5,
    r: 'Toyol tu mengaku dia nampak orang buka tempayan. Orang tu pakai songkok, tapi tangan dia sejuk macam ais.',
    f: async m => {
      await m.c('Toyol Pencuri', 'Empat ringgit sepuluh... empat ringgit dua puluh... eh. Kau siapa?', ['Pulangkan tabung tu', 'Kira balik, kau silap']);
      await m.c('Toyol Pencuri', 'Ini kerja aku! Kau ada kerja? Tak ada kan? Jangan kacau orang bekerja!'); await m.ajar('bos', 'Tok Wan');
      if (!await m.lawan([['toyol', 5, 1]], 'Toyol Pencuri mengamuk!')) return false;
      await m.c('Toyol Pencuri', 'Aduh, aduh! Ambil balik! Tapi yang pecahkan tempayan tu bukan aku!');
      await m.c('Toyol Pencuri', 'Malam tu aku lepak atas pokok. Ada orang tua buka tali. Songkok, kain pelikat, macam Atuk kau.');
      await m.c('Toyol Pencuri', 'Lepas tu dia pandang aku, dan bagi dua ringgit suruh diam. Tangan dia sejuk macam ais batu.');
      await m.c('Toyol Pencuri', 'Kau tahu tak apa yang pelik? Aku toyol. Aku pun takut.');
      m.f.toyol = 1; await m.beri({ rm: 20 });
    } },
  { id: 'kimi2', bab: 1, m: 'Pulangkan tabung ayam Kimi', h: 'Kimi masih di hujung jalan barat, tengah berpura-pura jaga jalan.', orang: 'kimi',
    r: 'Kimi nampak lampu rumah Atuk menyala sendiri.',
    f: async m => {
      await m.c('Kimi', 'Tabung aku! Kau memang terbaik! Kejap, aku kira. RM4.30. Eh, ada lebih dua ringgit.');
      await m.c('Kimi', 'Nah, botol kicap mak aku. Dah kosong. Orang kampung guna simpan hantu kecil, kan?'); await m.beri({ kicap: 3 });
      await m.ajar('kesan', 'Kimi'); await m.ajar('sial', 'Kimi'); m.G.sial = Math.max(m.G.sial || 0, 5);
      await m.c('Kimi', 'Oh ya. Semalam aku nampak lampu rumah Atuk kau menyala. Ada orang duduk dalam. Aku panggil, dia tak pusing.', ['Atuk?', 'Kau pasti?']);
      await m.c('Kimi', 'Dia duduk mengadap dinding. Aku balik rumah terus. Aku lari sebab, er, lapar.');
    } },
  { id: 'kunci', bab: 1, m: 'Minta kunci rumah Atuk', h: 'Tok Wan tahu di mana kunci pendua rumah Atuk.', orang: 'wan',
    r: 'Tok Wan sorok kunci pendua di Tebing Sungai.',
    f: async m => {
      await m.c('Tok Wan', 'Lampu menyala? Rumah tu aku sendiri yang kunci, dua malam lepas.');
      await m.c('Tok Wan', 'Kunci pendua aku sorok bawah batu di Tebing Sungai, barat jambatan. Aku ingat situ selamat. Rupa-rupanya ada yang bersarang.');
      await m.ajar('masa', 'Tok Wan'); await m.beri({ ubat: 2 });
    } },
  { id: 'kunci2', bab: 1, m: 'Ambil kunci di Tebing Sungai', h: 'Batu di hujung barat Tebing Sungai, utara Padang Lalang. Ada Jembalang dan Hantu Lumpur menunggu. Jurus Bayang sakit untuk Jembalang, jurus Tanah sakit untuk Lumpur.', tempat: [5, 17], thp: 6,
    r: 'Kunci rumah Atuk dah dapat, berlendir sikit.',
    f: async m => {
      await m.c('', 'Kau angkat batu. Kunci ada di situ. Tapi batu tu pun ada mata.');
      if (!await m.lawan([['jembalang', 5], ['lumpur', 6]], 'Batu tu rupanya Jembalang!')) return false;
      await m.c('', 'Kau lap kunci tu pada seluar. Ada tag kertas: "RUMAH MAN. JANGAN MASUK LEPAS MAGHRIB." Sekarang memang lepas Maghrib.'); m.f.rumah = 1;
    } },
  { id: 'masukrumah', bab: 1, m: 'Masuk rumah Atuk', h: 'Rumah Atuk berbumbung biru, di barat jalan besar, selatan perigi. Berdiri di depan pintu dan tekan "Masuk".', ke: [15, 28], bila: (G, w) => w === 'rumah',
    r: 'Rumah Atuk kosong, tapi kopi atas meja masih berasap.',
    f: async m => { await m.c('', 'Gelap. Bau kemenyan dan kopi. Pintu di belakang kau tertutup sendiri, perlahan, macam orang beradab.'); await m.c('', 'Ada empat pelita di empat penjuru. Semua padam. Yang peliknya, sumbu dia masih panas.'); } },
  { id: 'meja', bab: 1, m: 'Periksa meja Atuk', h: 'Meja ada di sebelah kanan bilik.', benda: 'meja',
    r: 'Atuk hidang kopi untuk dua orang. Satu cawan tak diminum.',
    f: async m => {
      await m.c('', 'Dua cawan kopi. Satu dah habis, tinggal hampas. Satu lagi penuh, sejuk beku, ada lapisan ais nipis.');
      await m.c('', 'Ais. Dalam rumah kampung. Bulan panas.');
      await m.c('', 'Bawah cawan ada nota tulisan Atuk: "Kalau cucu aku datang, suruh dia baca pantun di dinding. Yang lain tak akan faham."');
    } },
  { id: 'pantun', bab: 1, m: 'Baca pantun di dinding', h: 'Pantun tergantung di dinding atas.', benda: 'pantun', r: 'Pantun Atuk ialah susunan menyalakan pelita.', f: async m => { await m.pantun(); await m.c('', 'Empat baris, empat pelita. Nampaknya kena nyalakan ikut susunan pantun.'); } },
  { id: 'pelita', bab: 1, m: 'Nyalakan 4 pelita ikut pantun', h: 'Pergi pada setiap pelita dan baca keadaannya dulu. Baris pertama pantun ialah pelita pertama. Pantun boleh dibaca semula di dinding.', bendaP: ['pl2', 'pl3', 'pl1', 'pl4'], t: { pl1: 'Pelita ni retak dan paling tua. Badannya diikat dawai.', pl2: 'Pelita ni betul-betul di sebelah pintu masuk.', pl3: 'Pelita ni dekat dengan meja kopi.', pl4: 'Pelita ni di hujung dinding, sebelah pantun.' }, gagal: 'Angin entah dari mana memadamkan semua pelita. Susunan tu salah.',
    bantu: 'Bisikan macam suara Atuk: "Yang dekat pintu dulu, cu. Ikut anak panah."',
    r: 'Empat pelita menyala dan lantai rumah bergegar.',
    f: async m => { m.gegar(); await m.c('', 'Keempat-empat pelita menyala biru. Papan lantai terangkat, dan sesuatu yang berlumut naik di sebelah peti.'); } },
  { id: 'busut', bab: 1, m: 'Kalahkan penjaga peti', h: 'Jembalang Busut elemen Tanah, jadi jurus Bayang paling sakit. Bawa pasukan penuh dan penawar. Kalau susah, latih dulu di Padang Lalang atau Kebun Pisang.', hantu: ['busut', 61, 39], thp: 7,
    r: 'Penjaga peti tunduk. Dia dah lama bosan.',
    f: async m => {
      await m.c('Jembalang Busut', 'Siapa pijak lantai aku? Orang tua tu suruh aku jaga peti ni sampai darah daging dia datang.', ['Aku cucu dia', 'Lantai ni lantai Atuk aku']);
      await m.c('Jembalang Busut', 'Semua orang cakap macam tu. Semalam pun ada yang kata dia tuan rumah. Muka sama, bau lain. Aku kena uji.');
      if (!await m.lawan([['busut', 7, 1]], 'Jembalang Busut hentak lantai!')) return false;
      await m.c('Jembalang Busut', 'Hah. Pukulan kau memang keturunan dia. Kasar, tapi ada adab. Buka lah peti tu.');
    } },
  { id: 'peti', bab: 1, m: 'Buka peti Atuk', h: 'Peti di penjuru kiri atas rumah.', benda: 'peti',
    r: 'Dalam peti ada muka pertama diari Atuk: tempayan tu kurung satu benda sahaja.',
    f: async m => {
      await m.c('', 'Peti berkeriut. Dalamnya Labu Sayong, sedikit duit, dan sekeping kertas yang dikoyak dari sebuah diari.'); await m.beri({ sayong: 2, rm: 40 });
      await m.c('Diari Atuk, muka 1', 'Orang kampung ingat tempayan tu kurung semua hantu. Biarlah. Lebih baik dia orang fikir macam tu.');
      await m.c('Diari Atuk, muka 1', 'Sebenarnya dia kurung SATU sahaja. Hantu-hantu lain tu cuma tukang jaga.');
      await m.c('Diari Atuk, muka 1', 'Kalau satu hari nanti aku tak ada, cari aku. Tapi kalau aku balik sendiri, jangan sekali-kali');
      await m.c('', 'Ayat tu habis di situ. Bawahnya dah koyak.'); await m.c('', 'Kau cuba buka pintu untuk balik. Tak bergerak. Di luar hujan turun tiba-tiba. Nampaknya kau kena bermalam di sini.');
    } },
  { id: 'ketuk', bab: 1, m: 'Tidur atas tikar Atuk', h: 'Tikar ada di sebelah kiri bilik. Kau boleh guna tikar ni bila-bila masa nanti untuk tukar waktu.', benda: 'tikar',
    r: 'Tengah malam ada suara Atuk mengetuk pintu. Tapi itu bukan Atuk.',
    f: async m => {
      await m.gelap(2); await m.c('', 'Tok. Tok. Tok.'); await m.c('', 'Pukul tiga pagi. Ada orang mengetuk pintu.');
      await m.c('Suara di luar', 'Cu... Atuk ni. Sejuk di luar. Bukakan pintu.', ['Atuk?', 'Diam sahaja']);
      await m.c('', 'Suara tu memang suara Atuk. Tapi ketukan tu datang dari bahagian ATAS pintu. Tinggi sangat.');
      const i = await m.c('Suara di luar', 'Cu... kopi Atuk dah sejuk.', ['Tanya: apa nama kucing Atuk?', 'Jangan buka pintu']);
      if (i === 0) { await m.c('Suara di luar', '...'); await m.c('Suara di luar', 'Kucing.'); await m.c('', 'Atuk tak pernah bela kucing. Dia bela ayam, dan dia takut ayam tu.'); } else await m.c('', 'Kau pegang selak kuat-kuat. Di luar, sesuatu menghela nafas panjang, macam orang belajar cara bernafas.');
      await m.c('', 'Lama selepas tu, tapak kaki menjauh. Satu langkah. Kemudian dua serentak. Kemudian senyap.');
      await m.gelap(0); await m.c('', 'Kau terjaga. Pintu tak berkunci. Di anak tangga ada secawan kopi, dah beku jadi ais.'); await m.beri({ ubat: 2 });
    } },
  { id: 'lapor2', bab: 1, m: 'Bawa muka diari pada Tok Wan', h: 'Keluar dari rumah Atuk dan jumpa Tok Wan.', orang: 'wan',
    r: 'Tok Wan tahu lebih daripada apa yang dia cakap.',
    f: async m => {
      await m.c('Tok Wan', '"Kalau aku balik sendiri, jangan sekali-kali..." Jangan apa? Jangan apa, Man!');
      await m.c('', 'Tok Wan lipat kertas tu kecil-kecil. Tangan dia menggigil.');
      await m.c('Tok Wan', 'Dengar, cu. Kalau tempayan tu kurung satu benda sahaja, soalannya bukan siapa pecahkan. Soalannya, apa yang dah keluar.');
      await m.c('Tok Wan', 'Pergi jumpa Pak Mat. Dia yang paling kuat menuduh Atuk kau. Orang yang paling bising selalunya nampak sesuatu.'); await m.beri({ rm: 50, buluh: 1, ubat: 2 });
    } },
  // ==================== BAB 2 ====================
  { id: 'mat1', bab: 2, m: 'Bersemuka dengan Pak Mat', h: 'Pak Mat jaga kedai di timur jalan besar.', orang: 'mat',
    r: 'Pak Mat menuduh Atuk, dan stok minyak masak dia hilang.',
    f: async m => {
      await m.c('Pak Mat', 'Hah, cucu dia datang. Sejak Atuk kau lepaskan hantu tu, minyak masak aku hilang enam tin!', ['Atuk tak bersalah', 'Enam tin? Banyaknya']);
      await m.c('Pak Mat', 'Aku nampak dengan mata aku sendiri malam tu! Tapi aku tak nak cerita selagi minyak aku tak balik.');
      await m.c('Pak Mat', 'Ada tapak kaki berminyak menghala ke Kebun Pisang. Kau pawang, kau pergi. Aku, er, jaga kedai.');
    } },
  { id: 'tapak', bab: 2, m: 'Ikut 3 tapak kaki berminyak', h: 'Tapak kaki gelap di Kebun Pisang, sebelah timur kampung. Pijak untuk periksa. Hantu di sini tahap 5 hingga 8.', barang: [{ x: 32, y: 21, r: 'tapak' }, { x: 36, y: 24, r: 'tapak' }, { x: 33, y: 28, r: 'tapak' }], thp: 7,
    t: ['Tapak kaki licin. Saiz sepuluh. Dia melompat-lompat, macam orang gembira.', 'Tapak kedua. Sebelahnya tin minyak kosong, dijilat bersih.', 'Tapak ketiga masih basah. Dia dekat.'], r: 'Jejak minyak membawa ke hujung kebun.',
    f: async m => { await m.c('', 'Dari celah daun pisang ada bunyi orang menyanyi lagu raya. Sumbang.'); } },
  { id: 'minyak', bab: 2, m: 'Hadapi Orang Minyak', h: 'Orang Minyak elemen Api, jadi jurus Air paling sakit. Hantu Lumpur di Tebing Sungai ialah hantu Air. Laju dia tinggi, jadi selalunya dia dulu.', hantu: ['minyak', 38, 26], thp: 8,
    r: 'Orang Minyak kata ada orang lain bagi dia minyak supaya dia buat bising malam tu.',
    f: async m => {
      await m.c('Orang Minyak', 'Jangan pandang! Aku tengah letak losyen! Enam tin baru cukup sebelah kaki!');
      if (!await m.lawan([['pelesit', 7], ['minyak', 8, 1]], 'Pelesit peliharaan dia terbang dulu!')) return false;
      await m.c('Orang Minyak', 'Okay, okay! Aku mengaku pasal minyak. Tapi pasal tempayan bukan aku!');
      await m.c('Orang Minyak', 'Ada orang tua jumpa aku petang Khamis. Dia kata, malam ni pukul sembilan kau buat bising dekat kedai. Upah dia, minyak seumur hidup.');
      await m.c('Orang Minyak', 'Dia tak pijak tanah masa cakap tu. Aku ingat dia jaga kasut.');
    } },
  { id: 'mat2', bab: 2, m: 'Dengar cerita Pak Mat', h: 'Balik ke Kedai Mat.', orang: 'mat',
    r: 'Saksi 1, Pak Mat: pukul 9 malam Khamis, Atuk ada di KEDAI beli kain putih.',
    f: async m => {
      await m.c('Pak Mat', 'Orang Minyak? Dalam kebun aku? Ya Tuhan, aku jemur tuala di situ.');
      await m.c('Pak Mat', 'Baik, aku cerita. Malam Khamis, pukul sembilan tepat. Radio baru habis berita. Atuk kau datang beli kain putih tiga ela.');
      await m.c('Pak Mat', 'Aku hulur kopi, dia tolak. Atuk kau! Tolak kopi! Orang tu kalau nampak kopi, nama sendiri pun dia lupa.', ['Memang pelik', 'Mungkin dia tak sihat?']);
      await m.c('Pak Mat', 'Muka dia pucat. Dan dia bayar guna duit syiling lama. Tahun 1957. Cikgu Ros pun ada cakap dia nampak Atuk kau malam tu.'); m.f.saksi1 = 1; await m.beri({ kicap: 2, buluh: 2 });
    } },
  { id: 'serpihan', bab: 2, m: 'Cari 3 serpihan tempayan yang hilang', h: 'Serpihan bertanda emas ada di Tebing Sungai timur jambatan, di Kebun Pisang, dan di Padang Lalang. Setiap satu dijaga hantu. Pak Mat nampak hantu mengangkutnya.', thp: 8, n: G => `${bit(G.c.k)}/3`,
    set: [
      { tempat: [30, 17], r: 'serpihan', f: async m => { if (!await m.lawan([['lumpur', 7], ['pelesit', 8]], 'Hantu Lumpur duduk atas serpihan tu!')) return false; await m.c('', 'Pada serpihan ni ada lukisan lama: tiga orang lelaki memegang seutas tali kuning.'); } },
      { tempat: [34, 30], r: 'serpihan', f: async m => { if (!await m.lawan([['bajang', 8], ['toyol', 8]], 'Bajang melompat dari pelepah pisang!')) return false; await m.c('', 'Serpihan kedua: seorang daripada mereka ada DUA bayang.'); } },
      { tempat: [3, 21], r: 'serpihan', f: async m => { if (!await m.lawan([['jembalang', 7], ['pocong', 8]], 'Tanah terangkat di bawah serpihan!')) return false; await m.c('', 'Serpihan ketiga: bayang yang kedua tu tersenyum.'); } },
    ], r: 'Lukisan pada tempayan tunjuk tiga lelaki, dan seorang ada dua bayang.' },
  { id: 'cantum', bab: 2, m: 'Tunjuk serpihan pada Tok Wan', h: 'Tok Wan depan rumah dia.', orang: 'wan', r: 'Tok Wan salah seorang daripada tiga lelaki dalam lukisan tu.',
    f: async m => {
      await m.c('Tok Wan', 'Lukisan ni... aku yang lukis. Sebab tu hidung semua orang senget.', ['Siapa yang ada dua bayang?', 'Tok Wan pun ada di sini?']);
      await m.c('Tok Wan', 'Aku, Samad, dan Atuk kau. Empat puluh tahun dulu kami tiga beranak, eh, tiga berkawan, yang ikat tempayan tu.');
      await m.c('', 'Dia pandang kau lama sangat selepas tersasul.');
      await m.c('Tok Wan', 'Pasal dua bayang tu, aku lukis masa mengantuk. Dah, pergi jumpa Cikgu Ros. Dia pun nampak Atuk kau malam tu.'); await m.beri({ rm: 40, sayong: 1 });
    } },
  { id: 'ros', bab: 2, m: 'Tanya Cikgu Ros', h: 'Cikgu Ros di timur, tepi Kebun Pisang. Dia akan uji pengetahuan elemen kau, jadi tengok tab Elemen dulu. Lepas tu dia lawan guna Minyak, Pelesit dan Langsuir.', orang: 'ros', thp: 9,
    r: 'Saksi 2, Cikgu Ros: pukul 9 malam Khamis, Atuk ada di JETI memancing.',
    f: async m => {
      if (!m.f.kuiz) {
        await m.c('Cikgu Ros', 'Maklumat ada harganya. Cikgu tak percaya orang yang tak buat ulang kaji. Tiga soalan.');
        for (const [s, p, b, k] of [['Musuh kau Orang Minyak, elemen Api. Jurus apa paling sakit?', ['Air', 'Angin', 'Bayang'], 0, 'Air padamkan Api. Tengok kad musuh, ada tulis "Lemah".'], ['Toyol elemen Bayang. Hantu mana paling sesuai lawan dia?', ['Pocong (Tanah)', 'Orang Minyak (Api)', 'Pelesit (Angin)'], 2, 'Angin tiup Bayang sampai hilang.'], ['Pocong kau elemen Tanah. Hantu macam mana yang bahaya untuk dia?', ['Elemen Air', 'Elemen Bayang', 'Elemen Api'], 1, 'Bayang telan Tanah. Kalau jumpa, tukar hantu dulu.']]) {
          for (;;) { const i = await m.c('Cikgu Ros', s, p); if (i === b) { await m.c('Cikgu Ros', `Betul. ${k}`); break; } await m.c('Cikgu Ros', `Salah. ${k} Cuba lagi.`); }
        } m.f.kuiz = 1; await m.beri({ rm: 30 });
      }
      await m.c('Cikgu Ros', 'Teori dah lulus. Sekarang amali. Keluarkan hantu kau.', ['Sedia']); if (!await m.cabar('ros')) return false;
      await m.c('Cikgu Ros', 'Bagus! A tolak, sebab gaya kau macam ayam. Sekarang pasal Atuk kau.');
      await m.c('Cikgu Ros', 'Malam Khamis, pukul sembilan, Cikgu balik dari surau. Atuk kau duduk di jeti, memancing. Cikgu bagi salam.');
      await m.c('Cikgu Ros', 'Dia jawab. Tapi mulut dia bergerak dulu, suara dia sampai kemudian.', ['Tapi Pak Mat kata dia di kedai', 'Seram, Cikgu']);
      await m.c('Cikgu Ros', 'Pukul sembilan juga? Kedai dan jeti jauh. Seorang manusia tak boleh ada di dua tempat. Itu sains Tahun Empat.');
      await m.c('Cikgu Ros', 'Jalan ke Sawah Hujung dah dibuka. Mak Som tinggal di sana, dan dia tak pernah menipu. Dia pun tak pernah tidur.'); m.f.sawah = 1; m.f.saksi2 = 1;
    } },
  { id: 'som1', bab: 2, m: 'Jumpa Mak Som di Sawah Hujung', h: 'Ikut jalan besar terus ke selatan sampai habis, masuk ke Sawah Hujung. Rumah Mak Som di sebelah timur sawah.', orang: 'som',
    r: 'Orang-orang di sawah Mak Som berjalan malam-malam.',
    f: async m => {
      await m.c('Mak Som', 'Masuk, masuk. Jangan pijak batas tu. Itu bukan batas.', ['Habis tu apa?', 'Baik, Mak Som']);
      await m.c('Mak Som', 'Mak Som boleh cerita pasal Atuk kau. Tapi tolong dulu. Orang-orang di sawah ni dah pandai berjalan.');
      await m.c('Mak Som', 'Semalam dia ketuk pintu, minta garam. Mak Som bagi. Hari ni dia pulangkan garam tu, minta gula pula.');
      await m.c('Mak Som', 'Kau tangkap seekor Orang-orang. Yang bertopi kuning dalam padi tu. Tak payah ganas, dia baik.'); await m.ajar('hujan', 'Mak Som'); await m.beri({ balang: 2 });
    } },
  { id: 'oo', bab: 2, m: 'Tangkap seekor Orang-orang', h: 'Orang-orang bertopi kuning berjalan dalam padi di Sawah Hujung. Elemen dia Angin dan gred dia D, jadi Botol Kicap atau Tabung Buluh sesuai.', ke: [62, 13], thp: 8, bila: G => G.dex.orangorang === 2,
    r: 'Orang-orang tu dah masuk balang, bersama gula Mak Som.', f: async m => m.c('', 'Dalam poket baju dia ada sebungkus gula, belum buka.') },
  { id: 'som2', bab: 2, m: 'Balik jumpa Mak Som', h: 'Mak Som depan rumah dia di timur sawah.', orang: 'som',
    r: 'Saksi 3, Mak Som: pukul 9 malam Khamis, Atuk lalu di SAWAH tanpa bayang.',
    f: async m => {
      await m.c('Mak Som', 'Alhamdulillah. Gula Mak Som pun ada. Baik, duduk. Malam Khamis, pukul sembilan, jam dinding berbunyi.');
      await m.c('Mak Som', 'Atuk kau lalu tengah sawah, kaki ayam, menuju kubur. Bulan terang. Padi ada bayang, pokok ada bayang.');
      await m.c('Mak Som', 'Dia tak ada bayang.');
      await m.c('Mak Som', 'Kerbau Mak Som menangis. Kau pernah tengok kerbau menangis? Mak Som pun ikut menangis. Tak tahu kenapa.', ['Tiga orang nampak dia serentak', 'Dia ke kubur?']);
      await m.c('Mak Som', 'Ambil buli-buli ni. Benda tu lalu jambatan sungai setiap lewat malam. Pergi intai sendiri kalau kau berani. Lepas tu tolong Pak Leman di sawah barat.'); m.f.saksi3 = 1; await m.beri({ buli: 2 });
    } },
  { id: 'bayang', bab: 2, m: 'Intai jambatan waktu lewat malam', h: 'Mak Som kata benda tu lalu di jambatan setiap LEWAT MALAM. Tengok jam di atas kanan. Kalau belum masanya, minta Tok Wan bagi tumpang tidur atau guna tikar di rumah Atuk, kemudian berdiri di jambatan.', ke: [19, 17], thp: 9,
    bila: (G, w, k, P) => k.fasa === 2 && w === 'kampung' && P.y >= 14 && P.y <= 18 && (P.x === 19 || P.x === 20),
    r: 'Kau nampak sendiri: sesuatu memakai muka Atuk, berlatih berjalan atas air.',
    f: async m => {
      await m.c('', 'Kabus turun. Cengkerik berhenti. Di tengah sungai ada seorang lelaki tua berdiri. ATAS air.');
      await m.c('', 'Dia berjalan tiga langkah. Berhenti. Pusing. Ulang. Macam budak berlatih kawad.');
      await m.c('Atuk?', 'Satu... dua... kiri... kanan... batuk. Uhuk. Betul ke macam tu?', ['Atuk!', 'Tahan nafas']);
      await m.c('', 'Kepala dia berpusing dahulu. Badan dia menyusul kemudian.');
      await m.c('Atuk?', 'Oh. Kau. Cucu. Kau dah makan?'); await m.c('', 'Mulut dia senyum. Mata dia tak ikut.');
      if (!await m.lawan([['bajang', 9], ['lumpur', 10]], 'Dia tepuk tangan. Dua hantu bangkit dari air!')) return false;
      await m.c('', 'Bila kau pandang semula, sungai dah kosong. Di pagar jambatan tergantung kain putih tiga ela, basah kuyup.');
    } },
  { id: 'leman1', bab: 2, m: 'Tolong Pak Leman', h: 'Dia dengar bunyi orang kira duit dari dalam busut. Pak Leman berdiri di jalan tengah Sawah Hujung, sebelah barat. Dia akan uji kau dulu dengan Orang-orang dan Hantu Lumpur.', orang: 'leman', thp: 9,
    r: 'Tiga orang-orang jerami di sawah kena dipusing supaya busut terbuka.',
    f: async m => {
      await m.c('Pak Leman', 'Kau budak yang tangkap hantu tu? Tunjuk dulu. Aku tak nak budak pengsan dalam sawah aku, leceh nak angkat.', ['Jom']); if (!await m.cabar('leman')) return false;
      await m.c('Pak Leman', 'Boleh tahan. Dengar. Dalam busut tenggara tu ada Raja Toyol. Semua toyol kampung kerja untuk dia.');
      await m.c('Pak Leman', 'Atuk kau pasang tiga orang-orang jerami untuk kunci busut tu. Ada tangan gatal pusingkan semuanya.');
      await m.c('Pak Leman', 'Yang di barat laut mesti pandang ke kanan. Yang di timur laut mesti pandang ke bawah. Yang di barat daya mesti pandang ke atas.');
      await m.c('Pak Leman', 'Kalau betul, mata dia menyala. Kalau lupa, tanya aku balik. Aku memang suka ulang cerita.'); m.f.hala = { oo1: 1, oo2: 2, oo3: 3 };
    } },
  { id: 'susun', bab: 2, m: 'Pusing 3 orang-orang jerami', h: 'Barat laut pandang ke kanan. Timur laut pandang ke bawah. Barat daya pandang ke atas. Tekan "Pusing" sampai mata dia menyala. Pak Leman boleh ulang petunjuk ni.', hala: { oo1: 3, oo2: 0, oo3: 2 },
    r: 'Busut di tenggara sawah terbelah.', f: async m => { m.gegar(); await m.c('', 'Ketiga-tiga orang-orang menunduk serentak. Di tenggara, busut terbelah dua, dan ada bunyi syiling jatuh bertimbun.'); } },
  { id: 'raja', bab: 2, m: 'Kalahkan Raja Toyol', h: 'Busut di tenggara Sawah Hujung. Raja Toyol elemen Bayang, jadi bawa hantu Angin macam Pelesit atau Orang-orang. Dia ada dua pembantu, jadi bawa penawar.', hantu: ['toyolraja', 79, 20], thp: 11,
    r: 'Raja Toyol kata yang mengupah semua orang tu "meminjam muka".',
    f: async m => {
      await m.c('Raja Toyol', 'Siapa benarkan kau masuk pejabat aku? Ada temu janji?', ['Aku ada soalan', 'Pulangkan kasut orang kampung']);
      await m.c('Raja Toyol', 'Soalan kena bayar. Kasut pun kena bayar. Budak-budak, hantar tetamu ni keluar.');
      if (!await m.lawan([['toyol', 9], ['lumpur', 9], ['toyolraja', 11, 1]], 'Dua pengawal Raja Toyol mara dulu!')) return false;
      await m.c('Raja Toyol', 'Cukup! Mahkota aku mahal! Aku jawab, percuma, sekali ni sahaja.');
      await m.c('Raja Toyol', 'Yang upah budak aku diam, yang upah Orang Minyak, itu benda yang sama. Dia bukan orang. Dia MEMINJAM muka.');
      await m.c('Raja Toyol', 'Muka Atuk kau tu dia baru belajar pakai. Tu sebab dia selalu silap. Kopi, suara, bayang. Tapi dia belajar cepat.');
      await m.beri({ rm: 80, tempayan: 1 });
    } },
  { id: 'kasut', bab: 2, m: 'Pulangkan kasut curi pada tuannya', h: 'Dalam busut ada empat kasut sebelah. Pulangkan pada Mak Som, Pak Leman, Pak Mat dan Cikgu Ros. Dua yang pertama ada di sawah.', n: G => `${bit(G.c.k)}/4`,
    set: [
      { orang: 'som', f: async m => { await m.c('Mak Som', 'Selipar jepun Mak Som! Sebelah kiri! Dah dua bulan Mak Som pusing satu arah sahaja.'); await m.beri({ ubat: 1 }); } },
      { orang: 'leman', f: async m => { await m.c('Pak Leman', 'But aku. Ada... ada ikan keli dalam ni. Hidup. Terima kasih, aku rasa.'); await m.beri({ rm: 20 }); } },
      { orang: 'mat', f: async m => { await m.c('Pak Mat', 'Kasut raya aku! Aku tuduh jiran aku tiga tahun pasal kasut ni. Alamak.'); await m.beri({ kicap: 2 }); } },
      { orang: 'ros', f: async m => { await m.c('Cikgu Ros', 'Kasut tumit Cikgu. Bagus. Toyol tu mesti ketinggian dia dapat markah tambahan.'); await m.beri({ buluh: 1 }); } },
    ], r: 'Semua orang dapat balik kasut sebelah mereka. Nama Atuk mula bersih.' },
  { id: 'simpul', bab: 2, m: 'Ceritakan semua pada Tok Wan', h: 'Balik ke kampung dan jumpa Tok Wan. Fikir dulu: tiga saksi, tiga tempat, waktu yang sama. Senarai saksi ada dalam "Cerita setakat ni".', orang: 'wan',
    r: 'Yang orang kampung nampak malam tu bukan Atuk. Sesuatu sedang memakai muka dia.',
    f: async m => {
      await m.c('Tok Wan', 'Pukul sembilan malam Khamis. Mat nampak di kedai, Ros nampak di jeti, Som nampak di sawah. Kau rasa apa maksudnya?');
      for (;;) { const i = await m.c('Tok Wan', 'Jadi, apa sebenarnya yang berlaku?', ['Ketiga-tiga saksi menipu', 'Atuk lari cepat sangat', 'Yang mereka nampak bukan Atuk']); if (i === 2) break;
        await m.c('Tok Wan', i ? 'Lutut dia tu? Naik tangga pun dia berhenti dua kali. Fikir lagi. Kopi, suara, bayang.' : 'Mat memang kuat mengumpat, tapi Som tak pernah menipu. Fikir lagi. Apa yang pelik pada setiap cerita?'); }
      await m.c('Tok Wan', 'Ya. Tak minum kopi. Suara lambat. Tak ada bayang. Ada sesuatu yang berjalan guna muka dia.');
      await m.c('Tok Wan', 'Maknanya Atuk kau tak lepaskan apa-apa. Kau dah bersihkan nama dia. Aku sendiri akan beritahu orang kampung.');
      await m.c('Tok Wan', 'Tapi kalau benda tu berjalan sebagai dia, Atuk yang sebenar ada di mana? Som kata dia menuju kubur.');
      await m.c('Tok Wan', 'Pergi jumpa Pawang Samad di Kubur Lama. Dia garang. Tapi 40 tahun dulu, kami bertiga yang ikat tempayan tu.'); await m.beri({ rm: 80, balang: 3, ubat: 2 });
    } },
  // ==================== BAB 3 ====================
  { id: 'samad1', bab: 3, m: 'Jumpa Pawang Samad', h: 'Seberang jambatan ke utara, belok barat ke Kubur Lama. Samad jaga gapura di hujung utara. Hantu di sini tahap 8 hingga 11.', orang: 'samad', thp: 10,
    r: 'Pawang Samad nak tiga barang sebelum dia buka Kubur Dalam.',
    f: async m => {
      await m.c('Pawang Samad', 'Berhenti. Yang hidup, pergi balik. Yang mati, pergi tidur. Kau yang mana?', ['Yang hidup', 'Aku cucu Man']);
      await m.c('Pawang Samad', 'Cucu dia. Patut lah muka macam nak kena marah. Atuk kau masuk Kubur Dalam malam Khamis. Dia tak keluar lagi.');
      await m.c('Pawang Samad', 'Gapura ni aku kunci. Nak buka kena ada tiga barang: limau purut, kemenyan, dan setin air tebing sungai.');
      await m.c('Pawang Samad', 'Limau ada di Sawah Hujung. Kemenyan ada di Kedai Mat. Air tebing, kau ambil sendiri. Jangan ambil air paip, aku tahu beza.'); await m.ajar('purnama', 'Pawang Samad');
    } },
  { id: 'bahan', bab: 3, m: 'Cari 3 barang untuk Samad', h: 'Limau purut di barat Sawah Hujung, kemenyan dari Pak Mat, dan air di Tebing Sungai sebelah barat jambatan. Susunan mana-mana pun boleh.', n: G => `${bit(G.c.k)}/3`,
    set: [
      { benda: 'limau', f: async m => { await m.c('', 'Pokok limau purut. Kau petik tiga biji. Pokok tu petik kau balik, sehelai rambut.'); await m.c('', 'Adil.'); } },
      { orang: 'mat', f: async m => { await m.c('Pak Mat', 'Kemenyan? Untuk Samad? Orang tu hutang aku sebelas ringgit sejak 1998.'); await m.c('Pak Mat', 'Ambil lah. Percuma. Aku, er, dah silap tuduh Atuk kau. Jangan bagitahu orang aku minta maaf.'); await m.beri({ ubat: 1 }); } },
      { tempat: [12, 17], r: 'botol', f: async m => { await m.c('', 'Kau cedok air tebing. Pantulan muka kau dalam air tersenyum. Kau tak.'); if (!m.f.air) { await m.c('', 'Air berbuih. Ada yang tak suka air dia diambil!'); if (!await m.lawan([['lumpur', 9], ['lumpur', 10]], 'Dua Hantu Lumpur naik ke tebing!')) return false; m.f.air = 1; } await m.c('', 'Setin air tebing. Kau tutup rapat-rapat.'); } },
    ], r: 'Limau purut, kemenyan dan air tebing dah lengkap.' },
  { id: 'ujian', bab: 3, m: 'Bawa barang pada Samad', h: 'Pawang Samad di gapura utara Kubur Lama.', orang: 'samad', r: 'Samad suruh kau berlatih di Perigi Malam.',
    f: async m => { await m.c('Pawang Samad', 'Limau cukup. Kemenyan cukup. Air... bagus, dia masih tersenyum.'); await m.c('Pawang Samad', 'Tapi hantu kau belum cukup masak. Turun Perigi Malam di tengah kampung. Lawan sampai habis gelombang 4, lepas tu baru jumpa aku.'); await m.c('Pawang Samad', 'Dalam perigi tenaga tak pulih sendiri. Tapi setiap gelombang kau boleh pilih satu ganjaran. Pilih elok-elok.'); await m.beri({ ubat: 2 }); } },
  { id: 'perigi', bab: 3, m: 'Habiskan gelombang 4 di Perigi Malam', h: 'Perigi ada di barat jalan besar, selatan rumah Tok Wan. Rawat pasukan dulu. Lepas setiap gelombang pilih satu ganjaran, dan "Pulih separuh tenaga" selalunya paling berguna.', ke: [17, 26], thp: 12, bila: G => (G.rekod || 0) >= 4, n: G => `${Math.min(4, G.rekod || 0)}/4`,
    r: 'Kau tamatkan empat gelombang di Perigi Malam.', f: async m => m.c('', 'Dari dalam perigi ada suara bertepuk tangan. Perlahan. Satu tangan sahaja.') },
  { id: 'samad2', bab: 3, m: 'Lawan Pawang Samad', h: 'Samad akan uji kau sebelum buka gapura. Dia guna Jerangkung, Bola Api dan Penanggal, jadi bawa pelbagai elemen.', orang: 'samad', thp: 12,
    r: 'Gapura Kubur Dalam dah dibuka.',
    f: async m => {
      await m.c('Pawang Samad', 'Empat gelombang. Bau perigi pun ada pada kau. Satu lagi ujian. Yang di dalam sana tak bagi muka. Kalau dengan aku pun kau tumbang, baik kau balik.', ['Aku sedia']); if (!await m.cabar('samad')) return false;
      await m.c('Pawang Samad', 'Hmm. Atuk kau dulu pun menang tipis. Baik.'); m.gegar(); await m.c('', 'Samad renjis air limau pada gapura. Rantai besi jatuh satu demi satu.');
      await m.c('Pawang Samad', 'Dalam tu ada empat lentera. Nyalakan ikut usia kubur, dari yang PALING LAMA. Tahun ada tertulis pada batu. Yang tua mesti didahulukan, sama macam makan kenduri.'); m.f.kdalam = 1; await m.beri({ ubat: 3 });
    } },
  { id: 'lentera', bab: 3, m: 'Nyalakan 4 lentera, kubur paling lama dulu', h: 'Masuk melalui gapura sebelah Samad. Baca tahun pada setiap lentera. Tahun paling kecil ialah kubur paling lama, jadi nyalakan yang tu dulu.', bendaP: ['lt2', 'lt4', 'lt1', 'lt3'], t: { lt1: 'Batu di sebelah lentera ni bertulis: 1931.', lt2: 'Batu di sebelah lentera ni bertulis: 1888.', lt3: 'Batu di sebelah lentera ni bertulis: 1957.', lt4: 'Batu di sebelah lentera ni bertulis: 1902.' }, gagal: 'Semua lentera terpadam. Ada suara tua berdehem, tersinggung.', bantu: 'Suara Samad dari jauh: "1888 dulu lah! Ikut anak panah tu!"',
    r: 'Lentera menyala. Tiga muka diari Atuk terbang keluar dari kubur.',
    f: async m => { m.gegar(); await m.c('', 'Empat lentera menyala hijau. Tiga keping kertas terbang naik dari celah batu nisan dan jatuh di tiga tempat.'); await m.c('', 'Tulisan Atuk. Muka diari yang hilang! Tapi ada penunggu duduk atas setiap satu.'); } },
  { id: 'diari', bab: 3, m: 'Kutip 3 muka diari Atuk', h: 'Tiga kertas dalam Kubur Dalam, setiap satu ada penunggu. Boleh keluar rawat dulu, yang dah dikutip tak hilang.', thp: 12, n: G => `${bit(G.c.k)}/3`,
    set: [
      { tempat: [93, 12], r: 'kertas', f: async m => { if (!await m.lawan([['bolaapi', 12, 1]], 'Bola Api membakar tepi kertas!')) return false; await m.c('Diari Atuk, muka 2', 'Malam Khamis, pukul sembilan. Aku duduk dalam rumah, pintu berkunci.'); await m.c('Diari Atuk, muka 2', 'Dari tingkap aku nampak diri aku sendiri berjalan ke kedai Mat.'); } },
      { tempat: [109, 14], r: 'kertas', f: async m => { if (!await m.lawan([['jerangkung', 11], ['jerangkung', 12]], 'Dua Jerangkung berebut kertas!')) return false; await m.c('Diari Atuk, muka 3', 'Dia belajar jalan macam aku. Dia belajar batuk macam aku. Kopi sahaja dia tak reti.'); await m.c('Diari Atuk, muka 3', 'Dia datang minum dengan aku setiap malam. Aku layan. Selagi dia duduk depan aku, dia tak ganggu orang lain.'); } },
      { tempat: [94, 21], r: 'kertas', f: async m => { if (!await m.lawan([['pocong', 12], ['bolaapi', 13]], 'Pocong melompat keluar dari liang!')) return false; await m.c('Diari Atuk, muka 4', 'Kalau jadi apa-apa, tanya kawan lama aku di bilik hujung. Dia pukul dulu, baru bercakap. Bawa hantu elemen Bayang.'); await m.c('Diari Atuk, muka 4', 'Dia tak suka orang ketuk pintu. Bagi salam.'); } },
    ],
    r: 'Diari Atuk: benda tu datang minum kopi dengan dia setiap malam, sambil belajar jadi dia.', f: async m => { m.f.pintu2 = 1; await m.c('', 'Kau bagi salam di pintu besi. Lama. Kemudian pintu tu terbuka dari dalam.'); await m.c('', 'Ada suara menjawab salam kau. Suara tu datang dari bawah tanah.'); } },
  { id: 'pocongtua', bab: 3, m: 'Lawan Pocong Tua', h: 'Bilik hujung utara Kubur Dalam. Pocong Tua elemen Tanah, jadi hantu Bayang paling sesuai, contohnya Bajang atau Toyol. Pasukan tahap 13 ke atas lebih selamat.', hantu: ['pocongtua', 101, 3], thp: 14,
    r: 'Pocong Tua nampak sesuatu mengikut belakang Atuk, memakai baju Atuk.',
    f: async m => {
      await m.c('Pocong Tua', 'Empat puluh tahun tak ada orang bagi salam. Aku terharu. Aku nak menangis, tapi tangan aku berikat.', ['Atuk aku di mana?', 'Nak aku bukakan ikatan?']);
      await m.c('Pocong Tua', 'Adat tetap adat. Pukul dulu, cerita kemudian.');
      if (!await m.lawan([['jerangkung', 12], ['bolaapi', 13], ['pocongtua', 15, 1]], 'Penjaga kubur bangun mengiringi Pocong Tua!')) return false;
      await m.c('Pocong Tua', 'Cukup. Kau lulus. Atuk kau datang sini malam Khamis, nak ambil tali kuning yang lama. Dia nak ikat benda tu semula.');
      await m.c('Pocong Tua', 'Tapi dia tak datang seorang. Ada sesuatu ikut betul-betul di belakang dia. Pakai baju dia. Pakai MUKA dia.');
      await m.c('Pocong Tua', 'Bila Atuk kau pusing, benda tu pusing juga. Dia tak perasan. Aku menjerit, tapi mulut aku kan, kau tahu lah, kapas.');
      await m.c('Pocong Tua', 'Kemudian dua-dua lari ke arah sungai. Yang satu ada bayang, yang satu tak ada. Cari yang ada bayang.'); await m.beri({ rm: 120, sayong: 2, tempayan: 1 });
    } },
  { id: 'samad3', bab: 3, m: 'Tanya Samad perkara sebenar', h: 'Keluar dari Kubur Dalam melalui jalan selatan dan jumpa Pawang Samad.', orang: 'samad',
    r: 'Benda dalam tempayan tu saka. Kimi pula hilang di tepi sungai.',
    f: async m => {
      await m.c('Pawang Samad', 'Jadi dia dah pandai pakai muka. Aku dah agak. 40 tahun dulu dia cuma pandai pakai suara.', ['Apa benda tu sebenarnya?', 'Kenapa kau sorok?']);
      await m.c('Pawang Samad', 'Aku, Wan dan Atuk kau yang kurung dia. Orang panggil benda macam tu saka. Saka mesti ada tuan. Dan saka diwarisi.');
      await m.c('Pawang Samad', 'Aku tak akan cakap dia warisan keluarga siapa. Itu Wan yang kena mengaku. Tapi kau fikir lah, kenapa hantu semua senang dengar cakap kau.');
      m.gegar(); await m.c('', 'Tiba-tiba ada suara menjerit dari arah kampung.');
      await m.c('Tok Wan', 'CU! Balik cepat! Kimi hilang! Selipar dia ada di tepi sungai, dan ada tapak kaki basah... masuk ke dalam air!'); m.f.kimi = 1;
    } },
  { id: 'tamat3', bab: 3, m: 'Jumpa Tok Wan segera', h: 'Tok Wan tunggu depan rumah dia.', orang: 'wan',
    r: 'Kimi hilang dibawa ke sungai. Jeti menunggu.',
    f: async m => {
      await m.c('Tok Wan', 'Mak dia kata ada orang panggil Kimi dari luar tingkap tadi. Kimi keluar sebab dia kenal suara tu.');
      await m.c('Tok Wan', 'Suara Atuk kau.');
      await m.c('Tok Wan', 'Malam ni air sungai naik. Tak ada siapa boleh turun. Kau rehat, kuatkan pasukan. Bila air surut, kita ke Jeti.'); await m.beri({ rm: 150, tempayan: 1, balang: 5, ubat: 3 });
      await m.c('', 'TAMAT BAB 3. Bab 4, Sungai dan Jeti, akan menyusul. Sementara tu kau bebas memburu hantu jarang, naikkan bentuk hantu, dan siapkan permintaan orang kampung.');
    } },
  { id: 'bebas', bab: 3, m: 'Tunggu air surut (Bab 4 belum siap)', h: 'Bab 4 akan datang. Sekarang masa sesuai untuk cari hantu gred B dan A, lengkapkan Buku Hantu, siapkan permintaan orang kampung, dan kejar rekod di Perigi Malam.' },
];
const bit = k => { let n = 0; for (k = k || 0; k; k >>= 1) n += k & 1; return n; };
const m_kira = G => Object.keys(HANTU).filter(h => G.dex[h] === 2).length;
const lepasC = (G, id) => { const a = CERITA.findIndex(s => s.id === G.c.s), b = CERITA.findIndex(s => s.id === id); return a > b; };

// Permintaan orang kampung: siap sendiri, ambil ganjaran dari tab Misi. b: buka selepas langkah ini. n(G) pulangkan [ada, perlu]
const kenaK = (G, id, j) => G.kaji[id]?.[j] || 0;
const MINTA = [
  { id: 'q1', o: 'Kimi', b: 'kimi1', t: 'Kimi nak bukti kau hebat. Kalahkan 5 Pelesit.', n: G => [kenaK(G, 'pelesit', 'k'), 5], u: { rm: 40, kicap: 2 } },
  { id: 'q2', o: 'Cikgu Ros', b: 'dua', t: 'Kerja rumah: tangkap 6 jenis hantu.', n: G => [m_kira(G), 6], u: { rm: 60, buluh: 2 } },
  { id: 'q3', o: 'Tok Wan', b: 'kimi2', t: 'Jumpa satu hantu gred B atau A yang keluar melalui kesan.', n: G => [G.c.f.jarang ? 1 : 0, 1], u: { rm: 50, sayong: 1 } },
  { id: 'q10', o: 'Tok Wan', b: 'cantum', t: 'Campur dua hantu dalam Kuali Hitam dan buat hibrid pertama.', n: G => [Math.min(1, G.hibrid.length), 1], u: { rm: 60, buluh: 1, balang: 2 } },
  { id: 'q4', o: 'Pak Mat', b: 'mat2', t: 'Tebing Sungai becok. Tangkap seekor Hantu Lumpur.', n: G => [G.dex.lumpur === 2 ? 1 : 0, 1], u: { rm: 50, ubat: 3 } },
  { id: 'q5', o: 'Mak Som', b: 'som2', t: 'Halau 6 Hantu Lumpur dari sawah dan tebing.', n: G => [kenaK(G, 'lumpur', 'k'), 6], u: { rm: 80, buli: 2 } },
  { id: 'q6', o: 'Pak Leman', b: 'leman1', t: 'Naikkan bentuk seekor hantu.', n: G => [G.c.f.naik ? 1 : 0, 1], u: { rm: 80, tempayan: 1 } },
  { id: 'q7', o: 'Pawang Samad', b: 'samad1', t: 'Siapkan kajian penuh 3 jenis hantu dalam Buku Hantu.', n: G => [Object.keys(HANTU).filter(h => kenaK(G, h, 't') >= 3 && kenaK(G, h, 'k') >= 5).length, 3], u: { rm: 100, sayong: 2 } },
  { id: 'q8', o: 'Cikgu Ros', b: 'samad2', t: 'Projek besar: tangkap 14 jenis hantu.', n: G => [m_kira(G), 14], u: { rm: 150, tempayan: 1 } },
  { id: 'q9', o: 'Pawang Samad', b: 'pocongtua', t: 'Sampai gelombang 8 di Perigi Malam.', n: G => [G.rekod || 0, 8], u: { rm: 150, buli: 2 } },
];

// Sembang biasa bila orang tu tiada kena-mengena dengan misi sekarang
const BUAL = {
  mat: G => lepasC(G, 'simpul') ? 'Pasal Atuk kau tu, aku tak pernah kata apa-apa. Siapa kata aku kata?' : 'Beli bekas? Botol kicap paling laku minggu ni.',
  kimi: G => lepasC(G, 'kimi2') ? 'Aku dah ikat tabung ayam aku dengan rantai basikal. Cuba lah curi.' : 'Jangan kacau. Aku tengah jaga jalan.',
  ros: G => lepasC(G, 'ros') ? 'Ulang kaji elemen setiap malam. Hantu tak kira cuti sekolah.' : 'Kau yang jaga hantu Tok Wan tu? Cikgu perhatikan.',
  samad: G => lepasC(G, 'samad3') ? 'Tanya Wan. Bukan aku.' : lepasC(G, 'samad2') ? 'Yang tua dulu, yang muda kemudian. Lentera pun ada adab.' : 'Berhenti. Kubur Dalam bukan tempat budak main sorok-sorok.',
  som: G => lepasC(G, 'som2') ? 'Kerbau Mak Som dah tak menangis. Sekarang dia mengeluh.' : 'Tangkap seekor Orang-orang dulu, nak. Yang bertopi kuning dalam padi.',
  leman: G => lepasC(G, 'susun') ? 'Sawah dah senyap. Terlalu senyap. Aku rindu pula bunyi duit tu.' : lepasC(G, 'leman1') ? 'Barat laut pandang ke kanan. Timur laut pandang ke bawah. Barat daya pandang ke atas. Nak aku ulang lagi?' : 'Jangan pijak padi. Padi pun ada perasaan.',
};
