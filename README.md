# HIGHTECH EDUCATION

**Platform pembelajaran digital untuk guru & pelajar** — buku teks rasmi dan buku tambahan dalam satu tempat, dengan animasi, gambar, grafik, diagram dan contoh pengiraan langkah demi langkah.

> **Status:** Prototaip percubaan · Disember 2026
> Repo ini mengandungi aplikasi web statik yang boleh dijalankan pada tablet, PC dan laptop.

**Demo langsung:** [hightechdigital.my/hightech-education](https://hightechdigital.my/hightech-education/)

---

## Tangkapan skrin

*(Tangkapan skrin mod demo — tema gelap; tema cerah juga tersedia melalui butang tukar tema.)*

<table>
  <tr>
    <td width="50%"><img src="assets/screenshots/home-desktop.png" alt="Halaman utama HIGHTECH EDUCATION"></td>
    <td width="50%"><img src="assets/screenshots/library.png" alt="Perpustakaan buku digital"></td>
  </tr>
  <tr>
    <td><img src="assets/screenshots/reader-math.png" alt="Contoh pengiraan matematik langkah demi langkah"></td>
    <td><img src="assets/screenshots/reader-science.png" alt="Diagram kitaran air beranimasi"></td>
  </tr>
  <tr>
    <td><img src="assets/screenshots/reader-solar.png" alt="Animasi orbit sistem suria"></td>
    <td><img src="assets/screenshots/reader-pdf.png" alt="Pembaca PDF beranimasi"></td>
  </tr>
  <tr>
    <td><img src="assets/screenshots/encyclopedia.png" alt="Ensiklopedia Mini dengan carian dan kategori"></td>
    <td><img src="assets/screenshots/reader-encyclopedia.png" alt="Pembaca artikel Ensiklopedia Mini"></td>
  </tr>
</table>

<img src="assets/screenshots/home-mobile.png" alt="Paparan mudah alih" width="300">

---

## Apa yang ada dalam prototaip ini

- **Perpustakaan buku** — tapisan mengikut kategori (Buku Teks Rasmi / Buku Tambahan / Buku Muat Naik dalam mod awan) dan carian.
- **Ensiklopedia Mini** — 40 topik ringkas dalam 8 kategori (Sains, Matematik, Sejarah, Geografi, Bahasa, Teknologi, Kesihatan, Alam Sekitar) dengan carian, tapisan kategori dan pembaca artikel. Kandungan asal dalam Bahasa Melayu untuk bacaan pantas dan ulang kaji.
- **3 buku interaktif beranimasi:**
  - **Matematik** — *Pecahan: Tambah & Tolak* (bar pecahan, contoh pengiraan langkah demi langkah, kuiz).
  - **Sains** — *Kitaran Air* (diagram animasi 5 proses + fakta).
  - **Sains (Buku Tambahan)** — *Sistem Suria: Jelajah Planet* (animasi orbit, fakta planet, kuiz).
- **Pembaca PDF beranimasi** — fail PDF dirender halaman demi halaman dengan peralihan yang licin, menggunakan [PDF.js](https://mozilla.github.io/pdf.js/) yang disertakan secara tempatan (tiada CDN).
- **Muat naik buku (guru)** — seret & lepas fail PDF, isi tajuk/subjek/tingkatan/kategori, kemudian buku muncul dalam perpustakaan. Mod demo menyimpan pada peranti (IndexedDB); mod awan menyimpan dalam Supabase Storage.
- **Log masuk & peranan (Fasa 1)** — perpustakaan dan ensiklopedia dikunci sehingga pengguna log masuk; peranan `guru`/`pelajar` ditentukan oleh kod jemputan sekali guna; hanya guru boleh muat naik/padam buku; PDF disimpan dalam bucket peribadi dan dibaca melalui signed URL sementara. Sesi tidak kekal selepas pelayar ditutup dan tamat automatik selepas 30 minit tidak aktif.
- **Reka bentuk responsif** — sesuai untuk tablet, PC dan laptop; tema cerah/gelap; saiz teks boleh dibesarkan; mod skrin penuh.
- **PWA** — boleh dipasang sebagai aplikasi dan dibaca di luar talian selepas lawatan pertama (service worker).
- **Pautan dalaman** — contoh: `?buku=math-fractions&halaman=2` membuka buku terus pada halaman tertentu.

---

## Cara menjalankan

### 1. Lihat serta-merta (pelayan tempatan)

Perlukan **Node.js** (disyorkan) atau sebarang pelayan fail statik.

```powershell
cd HIGHTECH_EDUCATION
node serve.mjs
```

Kemudian buka: **http://127.0.0.1:4173**

Port lain boleh digunakan:

```powershell
node serve.mjs 8080
```

> **Penting:** Jangan buka `index.html` dengan klik dua kali (`file://`). Modul JavaScript dan PDF.js memerlukan pelayan HTTP/HTTPS. Guna `node serve.mjs` atau hos di internet (bahagian seterusnya).

### 2. Uji pada tablet dalam Wi-Fi yang sama

```powershell
$env:HOST = "0.0.0.0"
node serve.mjs
```

Kemudian buka alamat berikut pada tablet: `http://<alamat-IP-komputer>:4173`

Pastikan tablet dan komputer berada dalam rangkaian Wi-Fi yang sama, dan Windows Firewall membenarkan sambungan masuk pada port tersebut.

### 3. Hoskan di internet (pilihan)

Kerana ini laman statik, ia boleh dihoskan secara percuma di:

- **GitHub Pages** — perlukan repo public (atau akaun GitHub Pro untuk repo private).
- **Netlify / Vercel / Cloudflare Pages** — muat naik folder projek.

Selepas dihoskan, aplikasi boleh dipasang sebagai PWA pada tablet/telefon melalui menu pelayar (*Add to Home screen* / *Install app*).

---

## Buku demo dalam perpustakaan

| Buku | Subjek | Kategori | Jenis |
|---|---|---|---|
| Pecahan: Tambah & Tolak | Matematik · Tingkatan 1 | Buku Teks Rasmi | Interaktif |
| Kitaran Air | Sains · Tingkatan 1 | Buku Teks Rasmi | Interaktif |
| Sistem Suria: Jelajah Planet | Sains | Buku Tambahan | Interaktif |
| Modul Pecahan — Buku Digital | Matematik | Buku Tambahan | PDF (4 halaman) |

Buku PDF demo: [`assets/pdf/modul-pecahan.pdf`](assets/pdf/modul-pecahan.pdf).

---

## Apa maksud "PDF beranimasi"?

Format PDF standard tidak menyokong animasi penuh yang boleh dimainkan dalam semua pelayar. Dalam aplikasi ini:

1. **Halaman PDF** dirender oleh PDF.js dan diberi animasi peralihan (masuk dengan slide/lembut) setiap kali halaman bertukar.
2. **Buku interaktif** (format HTML) mempunyai animasi sebenar — bar yang bergerak, diagram kitaran air, orbit planet, langkah pengiraan yang muncul satu per satu.

Untuk kandungan yang benar-benar "hidup", gunakan buku interaktif. Fail PDF yang dimuat naik tetap boleh dibaca dalam pembaca beranimasi dan juga dibuka dalam tab baharu sebagai sandaran.

---

## Log masuk, peranan & storan buku (Fasa 1)

Fasa 1 yang sudah disediakan dalam kod:

- **Log masuk / daftar** menggunakan Supabase Auth (e-mel + kata laluan).
- **Perpustakaan dikunci** sehingga pengguna log masuk; buku demo juga tidak dipaparkan kepada pengguna yang belum log masuk.
- **Peranan `guru` / `pelajar`** ditentukan oleh **kod jemputan sekali guna** yang dicipta admin. Pengguna tidak boleh memilih sendiri peranan guru.
- **Hanya guru** boleh memuat naik atau memadam buku awan; pelajar hanya membaca.
- **PDF** disimpan dalam **bucket peribadi Supabase Storage** (had 50 MB, PDF sahaja) dan dibaca melalui **signed URL sementara**.
- **Sesi selamat** — sesi disimpan dalam `sessionStorage` (hilang apabila pelayar/aplikasi ditutup), ada butang **Log Keluar**, dan log keluar automatik selepas **30 minit** tidak aktif.

### Mod demo vs mod awan

- Jika [`supabase-config.js`](supabase-config.js) masih kosong → tapak berjalan dalam **mod demo**: perpustakaan terbuka, muat naik disimpan dalam IndexedDB peranti (had 150 MB).
- Jika `SUPABASE_URL` dan `SUPABASE_ANON_KEY` diisi → **mod awan** aktif dan semua ciri Fasa 1 di atas berkuat kuasa.

**Persediaan Supabase:** jalankan skema SQL, cipta kod jemputan, dan isi `supabase-config.js`. Langkah lengkap ada di [`supabase/README.md`](supabase/README.md).

> **Status semasa:** kod Fasa 1 sudah diuji dengan mock Supabase (log masuk, peranan, kunci perpustakaan, muat naik/padam awan, deep link, sesi). Mod awan sebenar hanya aktif selepas kunci projek Supabase diisi dan skema SQL dijalankan.

### Jalan pantas muat naik (guru)

1. Log masuk sebagai guru (mod awan) — atau guna mod demo tanpa log masuk.
2. Pergi ke bahagian **Untuk Guru** atau klik **Muat Naik Buku**.
3. Pilih atau seret & lepas fail **PDF** (had 50 MB mod awan; 150 MB mod demo).
4. Isi tajuk, subjek, tingkatan/kelas (pilihan) dan kategori.
5. Klik **Muat Naik & Tambah ke Perpustakaan**.

**Nota storan:** Dalam mod demo, fail hanya kelihatan pada pelayar/peranti yang sama dan hilang jika data pelayar dipadam. Dalam mod awan, fail disimpan di Supabase dan boleh dilihat pada semua peranti oleh pengguna yang log masuk. Fungsi **padam** tersedia pada kad buku (guru sahaja dalam mod awan).

---

## Struktur projek

```text
HIGHTECH_EDUCATION/
├── index.html               Halaman utama (landing, perpustakaan, ensiklopedia, borang muat naik, pembaca)
├── styles.css               Gaya penuh + animasi CSS
├── app.js                   Logik perpustakaan, carian, muat naik, log masuk/akaun, kunci akses, tema, PWA
├── cloud.js                 Operasi Supabase (profil, buku, Storage, signed URL)
├── supabase-config.js       Project URL + anon/publishable key (kosong = mod demo)
├── books.js                 Kandungan buku demo + fungsi interaksi
├── encyclopedia/
│   ├── index.js             Gabungan topik + susunan kategori
│   ├── helpers.js           Templat artikel + warna kategori
│   └── sains.js, matematik.js, sejarah.js, geografi.js, bahasa.js, teknologi.js, kesihatan.js, alam-sekitar.js
├── reader.js                Pembaca buku interaktif & kawalan pembaca
├── pdf-reader.js            Pembaca PDF (PDF.js)
├── serve.mjs                Pelayan statik untuk pratonton tempatan
├── sw.js                    Service worker (PWA / luar talian)
├── manifest.webmanifest     Manifest PWA
├── README.md
├── .gitignore
├── supabase/
│   ├── schema.sql           Jadual, trigger, RLS, bucket & polisi Storage
│   └── README.md            Panduan persediaan + pengurusan kod jemputan
└── assets/
    ├── favicon.svg
    ├── icon-192.png, icon-512.png, apple-touch-icon.png
    ├── pdf/modul-pecahan.pdf
    ├── vendor/pdfjs/        PDF.js + fail sumber (cmaps, fonts, wasm)
    └── vendor/supabase/     Klien Supabase JS (UMD, tempatan)
```

---

## Menambah kandungan

### A. Buku interaktif baharu

Edit [`books.js`](books.js):

1. Tambah halaman dalam bentuk HTML (dibungkus `<div class="reader-page">`).
2. Tambah objek baharu dalam array `BOOKS`:

```js
{
  id: 'sains-tenaga',
  title: 'Tenaga Boleh Diperbaharui',
  subject: 'Sains',
  level: 'Tingkatan 2',
  category: 'tambahan',
  categoryBase: 'tambahan',
  badge: 'Buku Tambahan',
  type: 'interactive',
  desc: 'Penerangan ringkas buku.',
  pagesLabel: '3 halaman',
  cover: ['#0f766e', '#22c55e'],
  glyph: '⚡',
  pages: tenagaPages,   // array { title, html, setup }
}
```

Komponen siap sedia yang boleh digunakan semula: `.frac`, `.frac-bar`, `.step`, `.quiz-opt`, `.fact-grid`, `.water-scene`, `.solar-system`, `.callout`.

### B. Buku PDF baharu

1. Letak fail di `assets/pdf/nama-fail.pdf`.
2. Tambah objek dalam `BOOKS`:

```js
{
  id: 'pdf-sains',
  title: 'Modul Sains (PDF)',
  subject: 'Sains',
  level: 'Modul Tambahan',
  category: 'tambahan',
  categoryBase: 'tambahan',
  badge: 'Buku Tambahan',
  type: 'pdf',
  desc: 'Penerangan ringkas.',
  pagesLabel: 'PDF',
  cover: ['#0369a1', '#06b6d4'],
  glyph: '📄',
  source: { url: 'assets/pdf/sains.pdf' },
}
```

### C. Atau guna borang muat naik

Cara paling mudah untuk percubaan: muat naik PDF melalui borang dalam bahagian **Untuk Guru** (storan tempatan, seperti diterangkan di atas).

---

## Ensiklopedia Mini

**Ensiklopedia Mini Edisi 1** mengandungi **40 topik** dalam 8 kategori. Setiap topik mempunyai:

- ringkasan 1–2 perenggan dalam Bahasa Melayu;
- 3 kad **Fakta Pantas**;
- nota tambahan (jika berkaitan), contohnya pautan kepada buku interaktif di Perpustakaan;
- carian dan tapisan kategori di halaman;
- pembaca yang sama seperti buku (saiz teks, tema cerah/gelap, skrin penuh).

**Mod akses:** Dalam mod demo, ensiklopedia terbuka kepada semua. Apabila mod awan aktif, ensiklopedia turut memerlukan log masuk pelajar atau guru.

**Pautan dalaman:** Contohnya `?buku=ens-sistem-suria` membuka artikel Sistem Suria terus dalam pembaca.

> Semua ringkasan ditulis khas untuk projek ini (bukan salinan Wikipedia). Rujuk buku teks dan sumber rasmi untuk butiran lanjut.

### Menambah topik ensiklopedia

1. Edit fail kategori yang sesuai dalam `encyclopedia/` (contoh `sains.js`).
2. Tambah satu panggilan `makeArticle({ ... })` dengan `id` unik berawalan `ens-`, `title`, `category`, `icon`, `keywords`, `body`, `facts` dan `callout` pilihan.
3. Jika anda mencipta fail kategori baharu, tambahkannya dalam `encyclopedia/index.js` dan dalam senarai `CORE_ASSETS` di `sw.js`.
4. Naikkan versi `CACHE_NAME` dalam `sw.js` jika ingin memaksa cache baharu.

---

## PWA & luar talian

- `manifest.webmanifest` menyediakan nama, ikon dan warna.
- `sw.js` menggunakan strategi **rangkaian dahulu, cache sebagai sandaran**.
- Selepas lawatan pertama, kandungan teras disimpan dalam cache. Jika Internet tiada, aplikasi masih boleh dibuka dengan kandungan yang telah dilawati.*
- Service worker hanya aktif pada `http://localhost`, `http://127.0.0.1` atau HTTPS (bukan `file://`).

\* Halaman PDF yang belum pernah dibuka mungkin belum berada dalam cache.

---

## Had prototaip & idea seterusnya

**Had semasa:**

- Fasa 1 (log masuk, kod jemputan, RLS, bucket peribadi, sesi selamat) sudah ada dalam kod tetapi **belum aktif** sehingga `supabase-config.js` diisi dan `schema.sql` dijalankan.
- Belum ada UI admin untuk mencipta/mengurus kod jemputan (guna SQL Editor).
- Belum ada aliran "lupa kata laluan" atau pengurusan peranti/sesi melalui UI.
- Buku demo interaktif dan Ensiklopedia Mini ialah aset statik; kawalan log masuk untuk kandungan ini adalah di peringkat UI. Buku sekolah sebenar (dimuat naik guru) dilindungi oleh bucket peribadi + signed URL.
- Ensiklopedia Mini Edisi 1 mempunyai 40 topik ringkas; ia bukan ensiklopedia penuh. Topik baharu boleh ditambah.
- Buku demo bukan buku teks berhak cipta; ia kandungan contoh yang dibina khas.
- Pautan dalaman dan muat naik bergantung pada pelayar moden (Chrome/Edge/Firefox/Safari terkini).

**Idea seterusnya:**

- Papan pemuka guru: cipta kod jemputan, urus akaun pelajar, kelas, tugasan dan kemajuan.
- Aliran "lupa kata laluan" dan pengurusan sesi/peranti aktif.
- Katalog buku teks rasmi KPM (dengan kebenaran penerbit/KPM) dan buku tambahan sekolah.
- Mod guru: susun buku mengikut kelas/subjek, tugasan dan kemajuan pelajar.
- Lebih banyak animasi: simulasi Sains, graf interaktif, geometri, sejarah garis masa.
- Sokongan berbilang bahasa (BM/BI) dan mod aksesibiliti tambahan.
- Analitik bacaan dan mod kuiz yang disimpan.

> **Peringatan hak cipta:** Jangan muat naik atau edarkan buku teks berhak cipta tanpa kebenaran pemilik hak cipta / Kementerian Pendidikan. Gunakan kandungan asal atau yang berlesen.

---

## Kredit

- [PDF.js](https://mozilla.github.io/pdf.js/) (Apache-2.0) — salinan lesen di `assets/vendor/pdfjs/LICENSE`.
- [Supabase JS](https://supabase.com/docs/reference/javascript) (MIT) — salinan lesen di `assets/vendor/supabase/LICENSE`.
- Ringkasan **Ensiklopedia Mini**: ditulis khas untuk projek ini (kandungan asal, bukan salinan ensiklopedia berhak cipta).
- Ikon & ilustrasi: dibina sendiri menggunakan CSS, SVG dan Pillow.
- Dibina sebagai prototaip percubaan untuk **HIGHTECH EDUCATION**.

---

## Lesen

Projek percubaan peribadi — belum ditetapkan lesen sumber terbuka. Sila hubungi pemilik repo sebelum menggunakan semula kod atau kandungan.
