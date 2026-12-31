import { makeArticle } from './helpers.js';

export default [
  makeArticle({
    id: 'ens-internet',
    title: 'Internet',
    category: 'Teknologi',
    icon: '🌐',
    keywords: 'internet, rangkaian, www, protokol, tcp/ip, pelayar, data',
    body: [
      '<strong>Internet</strong> ialah rangkaian komputer global yang membolehkan pertukaran maklumat dan komunikasi antara peranti di seluruh dunia. Ia menggunakan protokol seperti TCP/IP untuk menghantar data.',
      'World Wide Web (WWW) ialah perkhidmatan di Internet yang membolehkan pengguna mengakses halaman web melalui pelayar. Internet digunakan untuk pembelajaran, komunikasi, perniagaan dan hiburan, tetapi perlu digunakan dengan bijak.',
    ],
    facts: [
      ['🌐', 'Rangkaian global', 'Menghubungkan peranti di seluruh dunia.'],
      ['🕸️', 'WWW', 'Perkhidmatan halaman web yang diakses melalui pelayar.'],
      ['🧠', 'Guna bijak', 'Lindungi privasi dan elakkan maklumat palsu.'],
    ],
    callout: '<strong>Ingat:</strong> Tidak semua maklumat di Internet itu benar. Semak sumber sebelum mempercayai atau berkongsi sesuatu berita.',
  }),

  makeArticle({
    id: 'ens-kecerdasan-buatan',
    title: 'Kecerdasan Buatan (AI)',
    category: 'Teknologi',
    icon: '🤖',
    keywords: 'ai, kecerdasan buatan, pembelajaran mesin, data, algoritma, etika',
    body: [
      '<strong>Kecerdasan buatan (AI)</strong> ialah bidang sains komputer yang membangunkan sistem untuk melakukan tugas yang biasanya memerlukan kecerdasan manusia, seperti memahami bahasa, mengenal imej dan membuat keputusan.',
      'Pembelajaran mesin ialah satu cabang AI yang membolehkan sistem belajar daripada data tanpa diprogramkan secara langsung. AI digunakan dalam pengecaman suara, cadangan carian, kenderaan autonomi dan banyak lagi. Penggunaannya perlu beretika dan disemak oleh manusia.',
    ],
    facts: [
      ['🧠', 'Meniru kecerdasan', 'Sistem melakukan tugas yang memerlukan pemikiran manusia.'],
      ['📊', 'Pembelajaran mesin', 'Belajar daripada data untuk membuat ramalan atau keputusan.'],
      ['⚖️', 'Etika', 'Gunakan AI secara bertanggungjawab dan semak hasilnya.'],
    ],
    callout: '<strong>Contoh harian:</strong> Cadangan video, pembantu suara dan sistem terjemahan menggunakan teknologi AI.',
  }),

  makeArticle({
    id: 'ens-robotik',
    title: 'Robotik',
    category: 'Teknologi',
    icon: '🦾',
    keywords: 'robotik, robot, sensor, pengawal, penggerak, automasi, industri',
    body: [
      '<strong>Robotik</strong> ialah bidang yang menggabungkan kejuruteraan, sains komputer dan teknologi untuk membina serta mengawal robot. Robot ialah mesin yang boleh merasai persekitaran dan bertindak secara automatik atau separa automatik.',
      'Robot moden mempunyai sensor untuk mengumpul maklumat, pengawal untuk memprosesnya dan penggerak untuk bergerak. Robot banyak digunakan dalam industri, perubatan, pertanian dan penerokaan angkasa lepas.',
    ],
    facts: [
      ['📡', 'Sensor', 'Mengumpul maklumat tentang persekitaran.'],
      ['🧠', 'Pengawal', 'Memproses maklumat dan memberi arahan.'],
      ['⚙️', 'Penggerak', 'Membolehkan robot bergerak atau bertindak.'],
    ],
    callout: '<strong>Ingat:</strong> Robot tidak semestinya berbentuk manusia. Banyak robot di kilang hanyalah lengan mekanikal yang membantu melakukan kerja berulang.',
  }),

  makeArticle({
    id: 'ens-pengaturcaraan',
    title: 'Pengaturcaraan',
    category: 'Teknologi',
    icon: '💻',
    keywords: 'pengaturcaraan, kod, algoritma, python, javascript, java, fungsi',
    body: [
      '<strong>Pengaturcaraan</strong> ialah proses menulis arahan dalam bahasa yang difahami oleh komputer untuk menyelesaikan masalah atau melaksanakan tugas. Bahasa pengaturcaraan popular termasuk Python, JavaScript dan Java.',
      'Pengaturcara menggunakan <strong>algoritma</strong>, iaitu urutan langkah yang jelas, untuk menyelesaikan masalah. Konsep asas termasuk pemboleh ubah, gelung, syarat dan fungsi. Pengaturcaraan penting dalam membangunkan aplikasi dan teknologi.',
    ],
    facts: [
      ['⌨️', 'Arahan', 'Kod memberitahu komputer apa yang perlu dilakukan.'],
      ['🧩', 'Algoritma', 'Urutan langkah logik untuk menyelesaikan masalah.'],
      ['🐍', 'Bahasa', 'Contoh: Python, JavaScript dan Java.'],
    ],
    callout: '<strong>Tip:</strong> Mula dengan projek kecil seperti kalkulator atau kuiz ringkas untuk memahami asas pengaturcaraan.',
  }),

  makeArticle({
    id: 'ens-keselamatan-siber',
    title: 'Keselamatan Siber',
    category: 'Teknologi',
    icon: '🔐',
    keywords: 'keselamatan siber, kata laluan, 2fa, phishing, perisian hasad, privasi',
    body: [
      '<strong>Keselamatan siber</strong> ialah amalan melindungi sistem, rangkaian dan data daripada ancaman seperti penggodaman, phishing, perisian hasad dan kecurian identiti.',
      'Langkah asas termasuk menggunakan kata laluan yang kukuh, mengaktifkan pengesahan dua faktor, tidak mengklik pautan mencurigakan dan sentiasa mengemas kini perisian. Jangan kongsi maklumat peribadi secara berlebihan dalam talian.',
    ],
    facts: [
      ['🔑', 'Kata laluan kukuh', 'Gunakan gabungan huruf, nombor dan simbol yang sukar diteka.'],
      ['🛡️', '2FA', 'Pengesahan dua faktor menambah lapisan keselamatan.'],
      ['🎣', 'Phishing', 'Elakkan klik pautan atau lampiran daripada sumber yang tidak pasti.'],
    ],
    callout: '<strong>Ingat:</strong> Jangan kongsi kata laluan atau kod pengesahan dengan sesiapa, termasuk rakan atau orang yang mendakwa diri mereka kakitangan rasmi.',
  }),
];
