# Persediaan Supabase — Fasa 1

Panduan ini menyiapkan **log masuk**, **peranan guru/pelajar**, **kod jemputan sekali guna**, dan **storan PDF awan** untuk HIGHTECH EDUCATION.

> **Penting:** Gunakan projek Supabase yang **dedikated** untuk aplikasi ini. Skrip ini menambah trigger pada `auth.users`. Jika projek dikongsi dengan aplikasi lain, buat projek baharu dahulu.

---

## 1. Jalankan skema SQL

1. Buka [Supabase Dashboard](https://supabase.com/dashboard) → pilih projek.
2. Pergi ke **SQL Editor** → **New query**.
3. Tampal keseluruhan kandungan [`schema.sql`](schema.sql) dan klik **Run**.

Skrip itu akan mencipta:

| Objek | Fungsi |
|---|---|
| `public.profiles` | Nama, e-mel dan peranan (`guru` / `pelajar`) setiap pengguna |
| `public.invite_codes` | Kod jemputan sekali guna; peranan ditentukan oleh kod |
| `public.books` | Metadata buku yang dimuat naik guru |
| `storage.buckets` → `books` | Bucket PDF **peribadi** (had 50 MB, PDF sahaja) |
| Polisi RLS | Semua pengguna log masuk boleh baca; **guru sahaja** boleh muat naik/padam |
| Trigger `handle_new_user` | Menolak pendaftaran tanpa kod jemputan yang sah |

---

## 2. Cipta kod jemputan

Di **SQL Editor**, jalankan contoh di bahagian bawah `schema.sql`, contohnya:

```sql
-- Satu kod guru
insert into public.invite_codes (code, role)
select upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)), 'guru'
from generate_series(1, 1);

-- 20 kod pelajar
insert into public.invite_codes (code, role)
select upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)), 'pelajar'
from generate_series(1, 20);

select code, role, active, used_by, used_at
from public.invite_codes
order by created_at desc;
```

- Setiap kod **sekali guna**.
- Kod guru **jangan dikongsi secara terbuka** — sesiapa yang mempunyai kod guru boleh memuat naik buku.
- Pelajar mendaftar di tapak menggunakan kod masing-masing. Peranan diambil daripada kod, bukan dipilih sendiri.

---

## 3. Tetapan Auth (Authentication)

### E-mel & kata laluan
Pastikan **Email** provider diaktifkan (lazimnya sudah aktif secara default).

### Pengesahan e-mel
- **Untuk percubaan pantas:** matikan **Confirm email** di **Authentication → Sign In / Providers → Email**. Pengguna boleh terus log masuk selepas mendaftar.
- **Jika inginkan pengesahan e-mel:** biarkan **Confirm email** aktif, kemudian di **Authentication → URL Configuration**:
  - **Site URL:** `https://hightechdigital.my/hightech-education/`
  - **Redirect URLs:** tambah `https://hightechdigital.my/hightech-education/**`
  - Untuk ujian tempatan: tambah `http://127.0.0.1:4173/**`

Aplikasi akan memaparkan mesej “Semak e-mel” selepas pendaftaran jika pengesahan e-mel diperlukan.

---

## 4. Isi `supabase-config.js`

Di root projek, buka [`../supabase-config.js`](../supabase-config.js) dan isi:

```js
export const SUPABASE_URL = 'https://xxxxxxxxxxxx.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJ... atau sb_publishable_...';
```

- Ambil **Project URL** dan **anon / publishable key** dari **Project Settings → Data API / API Keys**.
- **Jangan** guna `service_role` key atau secret key di sini.
- Kunci awam memang kelihatan di pelayar. Keselamatan bergantung pada polisi RLS yang dipasang oleh `schema.sql`.

Selepas nilai diisi:

- Butang **Log Masuk** muncul di header.
- Perpustakaan dikunci sehingga pengguna log masuk (buku demo dan buku awan).
- Borang **Muat Naik Buku** hanya aktif untuk guru yang log masuk.
- Buku yang dimuat naik disimpan dalam bucket **peribadi** Supabase dan dipaparkan menggunakan **signed URL** sementara.

---

## 5. Uji aliran

1. Deploy atau jalankan tapak (`node serve.mjs`).
2. Klik **Log Masuk** → **Daftar**.
3. Isi nama, e-mel, kata laluan dan **kod jemputan guru** → daftar.
4. Log masuk → borang muat naik sepatutnya aktif.
5. Muat naik satu PDF ujian.
6. Log keluar → perpustakaan sepatutnya terkunci semula.
7. Daftar akaun pelajar dengan kod pelajar → pelajar boleh baca tetapi tidak nampak borang muat naik.

Semak di Supabase:

- **Table Editor → profiles**: peranan setiap akaun (`guru` / `pelajar`).
- **Storage → books**: fail PDF.
- **Table Editor → books**: metadata buku.

---

## Model keselamatan Fasa 1

- **Log masuk wajib** untuk semua kandungan perpustakaan.
- **Kod jemputan sekali guna** menghalang pendaftaran terbuka. Pendaftaran tanpa kod gagal.
- **Peranan guru** ditentukan oleh kod jemputan; bukan pilihan sendiri semasa daftar.
- **RLS** menghalang muat naik/padam buku atau fail oleh pelajar.
- **Bucket peribadi** — fail hanya boleh dibaca melalui signed URL sementara (1 jam) selepas log masuk.
- **Sesi** disimpan dalam `sessionStorage` oleh default (hilang apabila pelayar/aplikasi ditutup) dan mempunyai **log keluar automatik** selepas 30 minit tidak aktif. Kedua-duanya boleh diubah dalam `supabase-config.js`.
- Butang **Log Keluar** menutup pembaca dan mengunci perpustakaan semula.

### Had Fasa 1

- Admin belum ada UI pengurusan kod jemputan; gunakan SQL Editor.
- Belum ada "lupa kata laluan" atau pengurusan peranti/peranti aktif.
- Belum ada pengesahan peranan guru oleh admin melalui UI (peranan datang daripada kod jemputan).
- Buku demo interaktif ialah aset statik; kawalan baca hanya di peringkat UI. Buku sekolah sebenar (dimuat naik guru) dilindungi oleh bucket peribadi + RLS.
- Untuk menghalang peranti yang dicuri kekal log masuk, peranti masih perlu ada kunci skrin; aplikasi menambah lapisan log keluar automatik dan sesi tidak kekal.

---

## Rujukan ralat biasa

| Mesej | Punca |
|---|---|
| `Database error saving new user` | Kod jemputan tiada / tidak sah / sudah digunakan |
| `Invalid login credentials` | E-mel atau kata laluan salah |
| `Email not confirmed` | Pengesahan e-mel aktif; semak peti mel |
| `new row violates row-level security policy` | Akaun bukan guru atau sesi tamat semasa muat naik |
| `The resource already exists` | Nama fail bertembung; cuba muat naik semula |

---

Fasa seterusnya: **carian/bab/TOC, bookmark, kemajuan bacaan, kuiz, papan pemuka guru**.
