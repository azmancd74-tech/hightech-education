# HIGHTECH EDUCATION

**Platform pembelajaran digital untuk guru & pelajar** — buku teks rasmi dan buku tambahan dalam satu tempat, dengan animasi, gambar, grafik, diagram dan contoh pengiraan langkah demi langkah.

> **Status:** Prototaip percubaan · Disember 2026
> Repo ini mengandungi aplikasi web statik yang boleh dijalankan pada tablet, PC dan laptop.

**Demo langsung:** [hightechdigital.my/hightech-education](https://hightechdigital.my/hightech-education/)

---

## Tangkapan skrin

*(Tema gelap — tema cerah juga tersedia melalui butang tukar tema.)*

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
</table>

<img src="assets/screenshots/home-mobile.png" alt="Paparan mudah alih" width="300">

---

## Apa yang ada dalam prototaip ini

- **Perpustakaan buku** — tapisan mengikut kategori (Buku Teks Rasmi / Buku Tambahan / Muat Naik Saya) dan carian.
- **3 buku interaktif beranimasi:**
  - **Matematik** — *Pecahan: Tambah & Tolak* (bar pecahan, contoh pengiraan langkah demi langkah, kuiz).
  - **Sains** — *Kitaran Air* (diagram animasi 5 proses + fakta).
  - **Sains (Buku Tambahan)** — *Sistem Suria: Jelajah Planet* (animasi orbit, fakta planet, kuiz).
- **Pembaca PDF beranimasi** — fail PDF dirender halaman demi halaman dengan peralihan yang licin, menggunakan [PDF.js](https://mozilla.github.io/pdf.js/) yang disertakan secara tempatan (tiada CDN).
- **Muat naik buku (guru)** — seret & lepas fail PDF, isi tajuk/subjek/kategori, kemudian buku muncul dalam perpustakaan.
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

## Fungsi muat naik buku (untuk guru)

1. Pergi ke bahagian **Untuk Guru** atau klik **Muat Naik Buku**.
2. Pilih atau seret & lepas fail **PDF** (had percubaan: 150 MB).
3. Isi tajuk, subjek dan kategori.
4. Klik **Muat Naik & Tambah ke Perpustakaan**.

**Nota penting tentang storan:** Untuk prototaip ini, fail disimpan dalam **IndexedDB pelayar peranti itu sahaja** — ia tidak dimuat naik ke pelayan dan tidak berkongsi dengan peranti lain. Ini bermakna:

- Buku yang dimuat naik hanya kelihatan pada pelayar/peranti yang sama.
- Menghapuskan data pelayar akan memadamkan buku berkenaan.
- Untuk kegunaan sekolah sebenar, bahagian ini perlu disambungkan kepada storan awan/pelayan dan sistem log masuk guru.

Fungsi **padam** disediakan pada kad buku yang dimuat naik.

---

## Struktur projek

```text
HIGHTECH_EDUCATION/
├── index.html               Halaman utama (landing, perpustakaan, borang muat naik, pembaca)
├── styles.css               Gaya penuh + animasi CSS
├── app.js                   Logik perpustakaan, carian, muat naik (IndexedDB), tema, PWA
├── books.js                 Kandungan buku demo + fungsi interaksi
├── reader.js                Pembaca buku interaktif & kawalan pembaca
├── pdf-reader.js            Pembaca PDF (PDF.js)
├── serve.mjs                Pelayan statik untuk pratonton tempatan
├── sw.js                    Service worker (PWA / luar talian)
├── manifest.webmanifest     Manifest PWA
├── README.md
├── .gitignore
└── assets/
    ├── favicon.svg
    ├── icon-192.png, icon-512.png, apple-touch-icon.png
    ├── pdf/modul-pecahan.pdf
    └── vendor/pdfjs/        PDF.js + fail sumber (cmaps, fonts, wasm)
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

## PWA & luar talian

- `manifest.webmanifest` menyediakan nama, ikon dan warna.
- `sw.js` menggunakan strategi **rangkaian dahulu, cache sebagai sandaran**.
- Selepas lawatan pertama, kandungan teras disimpan dalam cache. Jika Internet tiada, aplikasi masih boleh dibuka dengan kandungan yang telah dilawati.*
- Service worker hanya aktif pada `http://localhost`, `http://127.0.0.1` atau HTTPS (bukan `file://`).

\* Halaman PDF yang belum pernah dibuka mungkin belum berada dalam cache.

---

## Had prototaip & idea seterusnya

**Had semasa:**

- Tiada log masuk / peranan guru & pelajar.
- Muat naik hanya disimpan di peranti pembaca (belum ada pelayan).
- Buku demo bukan buku teks berhak cipta; ia kandungan contoh yang dibina khas.
- Pautan dalaman dan muat naik bergantung pada pelayar moden (Chrome/Edge/Firefox/Safari terkini).

**Idea seterusnya:**

- Log masuk guru/pelajar + storan awan (contoh: Supabase, Firebase atau pelayan sendiri).
- Katalog buku teks rasmi KPM (dengan kebenaran penerbit/KPM) dan buku tambahan sekolah.
- Mod guru: susun buku mengikut kelas/subjek, tugasan dan kemajuan pelajar.
- Lebih banyak animasi: simulasi Sains, graf interaktif, geometri, sejarah garis masa.
- Sokongan berbilang bahasa (BM/BI) dan mod aksesibiliti tambahan.
- Analitik bacaan dan mod kuiz yang disimpan.

> **Peringatan hak cipta:** Jangan muat naik atau edarkan buku teks berhak cipta tanpa kebenaran pemilik hak cipta / Kementerian Pendidikan. Gunakan kandungan asal atau yang berlesen.

---

## Kredit

- [PDF.js](https://mozilla.github.io/pdf.js/) (Apache-2.0) — salinan lesen di `assets/vendor/pdfjs/LICENSE`.
- Ikon & ilustrasi: dibina sendiri menggunakan CSS, SVG dan Pillow.
- Dibina sebagai prototaip percubaan untuk **HIGHTECH EDUCATION**.

---

## Lesen

Projek percubaan peribadi — belum ditetapkan lesen sumber terbuka. Sila hubungi pemilik repo sebelum menggunakan semula kod atau kandungan.
