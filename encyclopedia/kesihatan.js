import { makeArticle } from './helpers.js';

export default [
  makeArticle({
    id: 'ens-pemakanan-seimbang',
    title: 'Pemakanan Seimbang',
    category: 'Kesihatan',
    icon: '🍎',
    keywords: 'pemakanan, karbohidrat, protein, lemak, vitamin, mineral, air, buah, sayur',
    body: [
      '<strong>Pemakanan seimbang</strong> membekalkan tenaga dan nutrien yang diperlukan oleh badan. Ia merangkumi karbohidrat, protein, lemak sihat, vitamin, mineral, serat dan air.',
      'Amalkan hidangan yang mengandungi pelbagai jenis makanan, termasuk buah-buahan dan sayur-sayuran, bijirin, protein tanpa lemak dan lemak sihat. Kurangkan makanan bergula, bergaram dan berlemak tepu.',
    ],
    facts: [
      ['🥗', 'Pelbagai nutrien', 'Karbohidrat, protein, lemak, vitamin dan mineral.'],
      ['🍎', 'Buah dan sayur', 'Sumber serat, vitamin dan mineral yang penting.'],
      ['🧂', 'Kurangkan', 'Hadkan gula, garam dan lemak tepu.'],
    ],
    callout: '<strong>Ingat:</strong> Minum air yang cukup setiap hari dan jangan skip sarapan kerana ia membantu mengekalkan tenaga untuk belajar.',
  }),

  makeArticle({
    id: 'ens-senaman',
    title: 'Senaman',
    category: 'Kesihatan',
    icon: '🏃',
    keywords: 'senaman, aktiviti fizikal, jantung, otot, tekanan, tidur, 60 minit',
    body: [
      '<strong>Senaman</strong> ialah aktiviti fizikal yang meningkatkan kesihatan jantung, kekuatan otot dan keseimbangan. Senaman juga membantu mengurangkan tekanan dan meningkatkan kualiti tidur.',
      'Kanak-kanak dan remaja disarankan melakukan sekurang-kurangnya <strong>60 minit</strong> aktiviti fizikal sederhana hingga cergas setiap hari. Pilih aktiviti yang menyeronokkan seperti berjalan, berlari, bermain bola atau berbasikal.',
    ],
    facts: [
      ['❤️', 'Jantung', 'Senaman yang kerap menguatkan jantung dan paru-paru.'],
      ['⏱️', '60 minit', 'Disaran untuk kanak-kanak dan remaja setiap hari.'],
      ['😊', 'Tekanan', 'Senaman membantu mengurangkan tekanan dan meningkatkan mood.'],
    ],
    callout: '<strong>Tip:</strong> Mulakan dengan aktiviti ringan seperti berjalan pantas selama 15 hingga 20 minit, kemudian tingkatkan secara berperingkat.',
  }),

  makeArticle({
    id: 'ens-tidur',
    title: 'Tidur yang Cukup',
    category: 'Kesihatan',
    icon: '😴',
    keywords: 'tidur, rehat, pemulihan, otak, memori, remaja, kanak-kanak',
    body: [
      '<strong>Tidur yang cukup</strong> penting untuk pertumbuhan, pembelajaran dan pemulihan badan. Semasa tidur, otak memproses maklumat yang dipelajari pada siang hari dan badan memulihkan tisu.',
      'Remaja memerlukan kira-kira <strong>8 hingga 10 jam</strong> tidur setiap malam, manakala kanak-kanak sekolah memerlukan lebih. Amalkan rutin tidur yang tetap, elakkan skrin sebelum tidur dan hadkan kafein pada waktu petang.',
    ],
    facts: [
      ['🌙', 'Remaja', 'Kira-kira 8 hingga 10 jam tidur setiap malam.'],
      ['🧠', 'Memori', 'Tidur membantu mengukuhkan pembelajaran dan ingatan.'],
      ['📱', 'Skrin', 'Elakkan penggunaan skrin sebelum tidur.'],
    ],
    callout: '<strong>Tip:</strong> Tidur dan bangun pada waktu yang sama setiap hari, termasuk hujung minggu, untuk mengekalkan rutin yang sihat.',
  }),

  makeArticle({
    id: 'ens-kebersihan-diri',
    title: 'Kebersihan Diri',
    category: 'Kesihatan',
    icon: '🧼',
    keywords: 'kebersihan, basuh tangan, mandi, gosok gigi, kuku, pakaian, penyakit',
    body: [
      '<strong>Kebersihan diri</strong> membantu mencegah penyakit berjangkit seperti selesema, cirit-birit dan jangkitan kulit. Amalan ini juga meningkatkan keyakinan diri.',
      'Amalan kebersihan diri termasuk membasuh tangan dengan sabun, mandi setiap hari, menggosok gigi dua kali sehari, memotong kuku dan memakai pakaian yang bersih. Tutup mulut dan hidung semasa bersin atau batuk.',
    ],
    facts: [
      ['🧼', 'Basuh tangan', 'Gunakan sabun dan air yang mengalir.'],
      ['🦷', 'Gosok gigi', 'Dua kali sehari, pagi dan sebelum tidur.'],
      ['👕', 'Pakaian bersih', 'Tukar pakaian dan stoking setiap hari.'],
    ],
    callout: '<strong>Ingat:</strong> Membasuh tangan dengan sabun selepas menggunakan tandas dan sebelum makan ialah cara mudah untuk mencegah penyakit.',
  }),

  makeArticle({
    id: 'ens-kesihatan-mental',
    title: 'Kesihatan Mental',
    category: 'Kesihatan',
    icon: '🧠',
    keywords: 'kesihatan mental, emosi, tekanan, kebimbangan, bantuan, rehat',
    body: [
      '<strong>Kesihatan mental</strong> ialah keadaan kesejahteraan emosi, psikologi dan sosial. Ia mempengaruhi cara kita berfikir, merasai dan bertindak dalam kehidupan harian.',
      'Semua orang boleh berasa sedih, bimbang atau tertekan kadang-kadang. Bercakap dengan ibu bapa, guru atau orang dewasa yang dipercayai, mendapatkan rehat yang cukup dan mengamalkan gaya hidup sihat boleh membantu. Dapatkan bantuan profesional jika perlu.',
    ],
    facts: [
      ['💭', 'Emosi dan fikiran', 'Mempengaruhi cara kita bertindak dan membuat keputusan.'],
      ['🗣️', 'Bercakap', 'Kongsi perasaan dengan orang dewasa yang dipercayai.'],
      ['🆘', 'Minta bantuan', 'Dapatkan bantuan awal jika tekanan berterusan.'],
    ],
    callout: '<strong>Ingat:</strong> Meminta bantuan bukan tanda kelemahan. Ia ialah langkah bijak untuk menjaga diri.',
  }),
];
