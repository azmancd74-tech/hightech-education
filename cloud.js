/* =========================================================
   HIGHTECH EDUCATION — operasi Supabase (Fasa 1)
   ========================================================= */
import { SUPABASE_URL, SUPABASE_ANON_KEY, SESSION_ONLY } from './supabase-config.js';

const supabaseUrl = String(SUPABASE_URL ?? '').trim();
const supabaseAnonKey = String(SUPABASE_ANON_KEY ?? '').trim();

/** Konfigurasi Supabase telah diisi. */
export const cloudConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/** Konfigurasi diisi tetapi pustaka Supabase tidak berjaya dimuatkan. */
export const cloudLibraryMissing =
  cloudConfigured && !(window.supabase && typeof window.supabase.createClient === 'function');

let client = null;

/** Cipta (sekali) klien Supabase. */
export function getClient() {
  if (!cloudConfigured || cloudLibraryMissing) return null;
  if (!client) {
    client = window.supabase.createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: SESSION_ONLY ? window.sessionStorage : window.localStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'implicit',
      },
    });
  }
  return client;
}

/** Profil pengguna yang sedang log masuk. */
export async function fetchProfile(userId) {
  const sb = getClient();
  if (!sb) throw new Error('Supabase tidak tersedia.');
  const { data, error } = await sb
    .from('profiles')
    .select('id, full_name, email, role')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data || null;
}

/** Senarai buku yang dimuat naik oleh guru ke awan. */
export async function fetchCloudBooks() {
  const sb = getClient();
  if (!sb) throw new Error('Supabase tidak tersedia.');
  const { data, error } = await sb
    .from('books')
    .select('id, title, subject, level, category, file_path, file_name, file_size, uploaded_by, uploader_name, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/** Dapatkan signed URL sementara untuk fail PDF dalam bucket peribadi. */
export async function createBookSignedUrl(filePath, expiresIn = 3600) {
  const sb = getClient();
  if (!sb) throw new Error('Supabase tidak tersedia.');
  const { data, error } = await sb.storage.from('books').createSignedUrl(filePath, expiresIn);
  if (error) throw error;
  if (!data?.signedUrl) throw new Error('Pautan buku tidak dapat diperoleh.');
  return data.signedUrl;
}

/** Muat naik fail PDF ke Storage dan simpan metadata dalam jadual books. */
export async function uploadBookToCloud({ file, title, subject, level, category, user, uploaderName }) {
  const sb = getClient();
  if (!sb) throw new Error('Supabase tidak tersedia.');
  if (!user?.id) throw new Error('Sila log masuk sebagai guru.');

  const bucket = sb.storage.from('books');
  const identifier =
    globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const filePath = `${user.id}/${identifier}.pdf`;

  const { error: uploadError } = await bucket.upload(filePath, file, {
    contentType: 'application/pdf',
    cacheControl: '3600',
    upsert: false,
  });
  if (uploadError) throw uploadError;

  const { data, error: dbError } = await sb
    .from('books')
    .insert({
      title,
      subject,
      level: level || null,
      category,
      file_path: filePath,
      file_name: file.name || 'fail.pdf',
      file_size: file.size || 0,
      uploaded_by: user.id,
      uploader_name: uploaderName || null,
    })
    .select()
    .single();

  if (dbError) {
    // Cuba buang fail yang sudah dimuat naik supaya storan tidak jadi yatim.
    try {
      await bucket.remove([filePath]);
    } catch {
      /* abaikan */
    }
    throw dbError;
  }

  return data;
}

/** Padam fail Storage dan rekod metadata buku. */
export async function deleteBookFromCloud({ id, filePath }) {
  const sb = getClient();
  if (!sb) throw new Error('Supabase tidak tersedia.');
  const bucket = sb.storage.from('books');

  const { error: storageError } = await bucket.remove([filePath]);
  if (storageError) throw storageError;

  const { error: dbError } = await sb.from('books').delete().eq('id', id);
  if (dbError) throw dbError;
}
