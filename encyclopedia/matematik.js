import { makeArticle } from './helpers.js';

export default [
  makeArticle({
    id: 'ens-pecahan',
    title: 'Pecahan',
    category: 'Matematik',
    icon: '½',
    keywords: 'pengangka, penyebut, pecahan setara, tambah, tolak, darab, bahagi',
    body: [
      '<strong>Pecahan</strong> menyatakan sebahagian daripada satu keseluruhan. Bahagian atas dipanggil <strong>pengangka</strong> dan bahagian bawah dipanggil <strong>penyebut</strong>. Contohnya, <span class="frac"><span>1</span><span>4</span></span> bermaksud satu daripada empat bahagian yang sama besar.',
      'Untuk menambah atau menolak pecahan, penyebut mestilah sama. Pecahan setara seperti <span class="frac"><span>1</span><span>2</span></span> = <span class="frac"><span>2</span><span>4</span></span> boleh digunakan untuk mendapatkan penyebut sepunya. Untuk mendarab pecahan, darabkan pengangka dan penyebut secara berasingan.',
    ],
    facts: [
      ['⬆️', 'Pengangka', 'Bilangan bahagian yang diambil atau dipertimbangkan.'],
      ['⬇️', 'Penyebut', 'Jumlah bahagian yang sama besar dalam satu keseluruhan.'],
      ['➕', 'Sama penyebut', 'Penyebut mesti sama sebelum pecahan ditambah atau ditolak.'],
    ],
    callout: 'Cuba buku interaktif <strong>Pecahan: Tambah &amp; Tolak</strong> untuk contoh pengiraan langkah demi langkah.',
  }),

  makeArticle({
    id: 'ens-nombor-perdana',
    title: 'Nombor Perdana',
    category: 'Matematik',
    icon: '🔢',
    keywords: 'perdana, faktor, nombor bulat, kriptografi, dua',
    body: [
      '<strong>Nombor perdana</strong> ialah nombor bulat lebih daripada 1 yang hanya mempunyai dua faktor, iaitu 1 dan nombor itu sendiri. Contohnya 2, 3, 5, 7, 11 dan 13.',
      'Nombor 1 bukan nombor perdana kerana ia hanya mempunyai satu faktor. Nombor 2 ialah satu-satunya nombor perdana genap. Nombor perdana penting dalam bidang kriptografi dan keselamatan komputer.',
    ],
    facts: [
      ['🔢', 'Contoh', '2, 3, 5, 7, 11 dan 13 ialah nombor perdana.'],
      ['2️⃣', 'Satu-satunya genap', '2 ialah satu-satunya nombor perdana yang genap.'],
      ['🚫', 'Bukan perdana', 'Nombor 1 bukan nombor perdana.'],
    ],
    callout: '<strong>Tip:</strong> Untuk menguji sama ada nombor kecil itu perdana, cuba bahagikannya dengan nombor perdana yang lebih kecil seperti 2, 3, 5 dan 7.',
  }),

  makeArticle({
    id: 'ens-geometri-asas',
    title: 'Geometri Asas',
    category: 'Matematik',
    icon: '📐',
    keywords: 'titik, garis, sudut, poligon, perimeter, luas, segi tiga',
    body: [
      '<strong>Geometri</strong> mengkaji bentuk, saiz, kedudukan dan sifat ruang. Asasnya termasuk titik, garis, satah dan sudut.',
      'Poligon seperti segi tiga, segi empat dan pentagon dibentuk oleh garis lurus. <strong>Perimeter</strong> ialah jumlah panjang sempadan, manakala <strong>luas</strong> ialah ruang di dalam bentuk. Jumlah sudut pedalaman segi tiga ialah 180° dan segi empat ialah 360°.',
    ],
    facts: [
      ['📐', 'Segi tiga', 'Jumlah sudut pedalaman ialah 180°.'],
      ['⬛', 'Segi empat', 'Jumlah sudut pedalaman ialah 360°.'],
      ['📏', 'Perimeter', 'Jumlah panjang semua sisi atau sempadan bentuk.'],
    ],
    callout: '<strong>Contoh:</strong> Segi empat sama mempunyai empat sisi yang sama panjang dan empat sudut tepat (90°).',
  }),

  makeArticle({
    id: 'ens-pi',
    title: 'Pi (π)',
    category: 'Matematik',
    icon: 'π',
    keywords: 'pi, bulatan, lilitan, diameter, jejari, sfera, silinder',
    body: [
      '<strong>Pi (π)</strong> ialah nisbah lilitan bulatan kepada diameternya. Nilainya kira-kira <strong>3.14159</strong> dan mewakili nombor tak nisbah yang digitnya tidak berulang dan tidak berakhir.',
      'Pi digunakan dalam rumus geometri seperti lilitan bulatan (2πr), luas bulatan (πr²), isi padu silinder (πr²h) dan luas permukaan sfera (4πr²).',
    ],
    facts: [
      ['π', 'Nilai hampir', 'π ≈ 3.14159.'],
      ['⭕', 'Lilitan', 'Lilitan bulatan = 2πr, dengan r ialah jejari.'],
      ['🟣', 'Luas bulatan', 'Luas bulatan = πr².'],
    ],
    callout: '<strong>Tahukah anda?</strong> 22/7 ialah anggaran pi yang biasa digunakan dalam pengiraan harian.',
  }),

  makeArticle({
    id: 'ens-statistik',
    title: 'Statistik Asas',
    category: 'Matematik',
    icon: '📊',
    keywords: 'min, median, mod, julat, data, carta, graf, purata',
    body: [
      '<strong>Statistik</strong> ialah cabang matematik yang mengumpul, menyusun, mempersembahkan dan mentafsir data. Data boleh dipaparkan melalui jadual, carta bar, carta pai dan graf garis.',
      '<strong>Min</strong> ialah purata, <strong>median</strong> ialah nilai tengah apabila data disusun, dan <strong>mod</strong> ialah nilai yang paling kerap muncul. <strong>Julat</strong> ialah beza antara nilai tertinggi dan terendah. Statistik membantu kita membuat keputusan berdasarkan bukti.',
    ],
    facts: [
      ['➗', 'Min', 'Jumlah semua data dibahagikan dengan bilangan data.'],
      ['📋', 'Median', 'Nilai tengah selepas data disusun mengikut urutan.'],
      ['🔁', 'Mod', 'Nilai yang paling kerap muncul dalam set data.'],
    ],
    callout: '<strong>Ingat:</strong> Median lebih sesuai digunakan apabila terdapat nilai pencong (outlier) yang sangat besar atau sangat kecil.',
  }),
];
