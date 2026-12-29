/* =========================================================
   HIGHTECH EDUCATION — konfigurasi Supabase Fasa 1
   ---------------------------------------------------------
   Isi dua nilai di bawah dengan butiran projek Supabase anda:

   1) SUPABASE_URL      = Project URL
   2) SUPABASE_ANON_KEY = anon / publishable key

   PENTING:
   - Hanya masukkan kunci awam (anon / publishable).
   - JANGAN masukkan service_role / secret key di sini.
   - Kunci ini memang akan kelihatan di pelayar; keselamatan
     data bergantung kepada polisi RLS di pangkalan data.
   - Jika kedua-dua nilai kosong, tapak berjalan dalam mod
     demo lama (perpustakaan terbuka + muat naik tempatan).

   Lihat supabase/README.md untuk langkah mencipta jadual,
   bucket storan, dan polisi keselamatan.
   ========================================================= */

export const SUPABASE_URL = '';
export const SUPABASE_ANON_KEY = '';

/* Simpan sesi log masuk dalam sessionStorage (hilang apabila
   pelayar/aplikasi ditutup) untuk mengurangkan risiko jika
   peranti hilang atau dicuri. */
export const SESSION_ONLY = true;

/* Log keluar automatik selepas tidak aktif.
   Tetapkan 0 untuk mematikan. */
export const IDLE_LOGOUT_MINUTES = 30;
