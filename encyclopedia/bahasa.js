import { makeArticle } from './helpers.js';

export default [
  makeArticle({
    id: 'ens-kata-nama',
    title: 'Kata Nama',
    category: 'Bahasa',
    icon: '📖',
    keywords: 'kata nama, kata nama am, kata nama khas, bahasa melayu, tatabahasa',
    body: [
      '<strong>Kata nama</strong> ialah kata yang menamakan orang, tempat, benda, haiwan, tumbuhan atau konsep. Kata nama terbahagi kepada kata nama am dan kata nama khas.',
      'Kata nama am merujuk sesuatu secara umum seperti buku, sekolah dan pelajar. Kata nama khas merujuk nama khusus seperti Kuala Lumpur, Aina dan Proton, serta dieja dengan huruf besar.',
    ],
    facts: [
      ['📚', 'Kata nama am', 'Contoh: buku, sekolah, pelajar.'],
      ['🔤', 'Kata nama khas', 'Contoh: Kuala Lumpur, Aina, Proton.'],
      ['🅰️', 'Ejaan', 'Kata nama khas dieja dengan huruf besar.'],
    ],
    callout: '<strong>Contoh ayat:</strong> "Aina membaca buku di Perpustakaan Negara." "Aina" dan "Perpustakaan Negara" ialah kata nama khas.',
  }),

  makeArticle({
    id: 'ens-kata-kerja',
    title: 'Kata Kerja',
    category: 'Bahasa',
    icon: '🏃',
    keywords: 'kata kerja, transitif, tak transitif, perbuatan, keadaan, tatabahasa',
    body: [
      '<strong>Kata kerja</strong> ialah kata yang menunjukkan perbuatan, tindakan atau keadaan. Contohnya membaca, berlari, tidur dan menjadi.',
      'Kata kerja boleh terbina daripada kata dasar atau kata berimbuhan. Kata kerja <strong>transitif</strong> memerlukan objek, manakala kata kerja <strong>tak transitif</strong> tidak memerlukan objek. Contohnya, "Aina membaca buku" (transitif) dan "Kanak-kanak itu tidur" (tak transitif).',
    ],
    facts: [
      ['🏃', 'Perbuatan', 'Menunjukkan tindakan atau keadaan.'],
      ['🎯', 'Transitif', 'Memerlukan objek selepas kata kerja.'],
      ['🚶', 'Tak transitif', 'Tidak memerlukan objek selepas kata kerja.'],
    ],
    callout: '<strong>Tip:</strong> Tanya "buat apa?" untuk mencari kata kerja dalam ayat.',
  }),

  makeArticle({
    id: 'ens-peribahasa',
    title: 'Peribahasa',
    category: 'Bahasa',
    icon: '💬',
    keywords: 'peribahasa, perumpamaan, pepatah, bidalan, simpulan bahasa, nasihat',
    body: [
      '<strong>Peribahasa</strong> ialah ungkapan ringkas yang mengandungi nasihat, pengajaran atau nilai. Contohnya, "Sikit-sikit, lama-lama jadi bukit" bermaksud usaha kecil yang berterusan akan membuahkan hasil.',
      'Peribahasa juga boleh berbentuk perumpamaan, simpulan bahasa, pepatah atau bidalan. Penggunaannya menjadikan bahasa lebih menarik, tetapi hendaklah digunakan dengan tepat mengikut konteks.',
    ],
    facts: [
      ['💡', 'Maksud', 'Mengandungi nasihat atau pengajaran.'],
      ['✂️', 'Ringkas', 'Ungkapan pendek yang mudah diingat.'],
      ['🎯', 'Tepat', 'Gunakan mengikut konteks yang sesuai.'],
    ],
    callout: '<strong>Contoh:</strong> "Bagai aur dengan tebing" bermaksud saling membantu antara satu sama lain.',
  }),

  makeArticle({
    id: 'ens-pantun',
    title: 'Pantun',
    category: 'Bahasa',
    icon: '🎭',
    keywords: 'pantun, puisi tradisional, sampiran, maksud, rima, rangkap, bahasa melayu',
    body: [
      '<strong>Pantun</strong> ialah sejenis puisi tradisional Melayu yang biasanya terdiri daripada empat baris dalam satu rangkap. Dua baris pertama ialah <strong>sampiran</strong> dan dua baris terakhir ialah isi atau maksud.',
      'Pantun mempunyai rima yang teratur, lazimnya a-b-a-b, dan setiap baris biasanya terdiri daripada 8 hingga 12 suku kata. Pantun digunakan untuk menyampaikan nasihat, sindiran, jenaka dan perasaan.',
    ],
    facts: [
      ['4️⃣', 'Empat baris', 'Satu rangkap pantun biasanya mempunyai empat baris.'],
      ['🎵', 'Rima', 'Rima lazimnya a-b-a-b.'],
      ['🧩', 'Struktur', 'Dua baris sampiran dan dua baris maksud.'],
    ],
    callout: '<strong>Contoh:</strong> "Pergi ke pasar membeli ubi, / Ubi dimasak bersama santan; / Ilmu dicari setiap hari, / Agar hidup penuh berkat."',
  }),

  makeArticle({
    id: 'ens-simpulan-bahasa',
    title: 'Simpulan Bahasa',
    category: 'Bahasa',
    icon: '🗣️',
    keywords: 'simpulan bahasa, makna kiasan, buah tangan, ringan tulang, panjang tangan, bahasa melayu',
    body: [
      '<strong>Simpulan bahasa</strong> ialah ungkapan yang terdiri daripada dua perkataan atau lebih dan membawa makna kiasan. Maknanya tidak dapat difahami secara harfiah daripada perkataan yang membentuknya.',
      'Contohnya, "buah tangan" bermaksud hadiah, "ringan tulang" bermaksud rajin, dan "panjang tangan" bermaksud suka mencuri. Simpulan bahasa menjadikan bahasa Melayu lebih hidup dan berwarna.',
    ],
    facts: [
      ['🎁', 'Buah tangan', 'Bermaksud hadiah atau cenderahati.'],
      ['💪', 'Ringan tulang', 'Bermaksud rajin berusaha.'],
      ['✋', 'Panjang tangan', 'Bermaksud suka mencuri.'],
    ],
    callout: '<strong>Ingat:</strong> Simpulan bahasa tidak boleh diterjemahkan secara perkataan demi perkataan.',
  }),
];
