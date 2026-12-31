/* =========================================================
   HIGHTECH EDUCATION — aplikasi utama
   Fasa 1: log masuk Supabase, peranan, kod jemputan, awan
   ========================================================= */
import { BOOKS } from './books.js';
import { ENCYCLOPEDIA, ENCYCLOPEDIA_CATEGORIES } from './encyclopedia/index.js';
import { initReader, openBook, closeReader, isReaderOpen } from './reader.js';
import { IDLE_LOGOUT_MINUTES } from './supabase-config.js';
import {
  cloudConfigured,
  cloudLibraryMissing,
  getClient,
  fetchProfile,
  fetchCloudBooks,
  createBookSignedUrl,
  uploadBookToCloud,
  deleteBookFromCloud,
} from './cloud.js';

/* ---------- rujukan DOM ---------- */
const filterTabs = document.getElementById('filterTabs');
const booksGrid = document.getElementById('booksGrid');
const libraryToolbar = document.getElementById('libraryToolbar');
const libraryGate = document.getElementById('libraryGate');
const libraryGateTitle = document.getElementById('libraryGateTitle');
const libraryGateText = document.getElementById('libraryGateText');
const libraryGateLogin = document.getElementById('libraryGateLogin');
const libraryGateNote = libraryGate?.querySelector('.library-gate-note') || null;
const emptyState = document.getElementById('emptyState');
const bookSearch = document.getElementById('bookSearch');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const toastEl = document.getElementById('toast');
const heroDemoBtn = document.getElementById('heroDemoBtn');
const siteHeader = document.getElementById('siteHeader');
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

const uploadForm = document.getElementById('uploadForm');
const dropzone = document.getElementById('dropzone');
const pdfInput = document.getElementById('pdfInput');
const filePicked = document.getElementById('filePicked');
const fileNameEl = document.getElementById('fileName');
const fileSizeEl = document.getElementById('fileSize');
const removeFileBtn = document.getElementById('removeFile');
const bookTitleInput = document.getElementById('bookTitleInput');
const bookSubjectInput = document.getElementById('bookSubjectInput');
const bookLevelInput = document.getElementById('bookLevelInput');
const uploadSubmit = document.getElementById('uploadSubmit');
const uploadHint = document.getElementById('uploadHint');
const uploadStorageNote = document.getElementById('uploadStorageNote');
const uploadLocked = document.getElementById('uploadLocked');
const uploadLockedTitle = document.getElementById('uploadLockedTitle');
const uploadLockedText = document.getElementById('uploadLockedText');
const uploadLockedBtn = document.getElementById('uploadLockedBtn');

const authBtn = document.getElementById('authBtn');
const authBtnLabel = document.getElementById('authBtnLabel');
const authModal = document.getElementById('authModal');
const authShell = document.getElementById('authShell');
const authClose = document.getElementById('authClose');
const authTabs = document.getElementById('authTabs');
const authTabLogin = document.getElementById('authTabLogin');
const authTabSignup = document.getElementById('authTabSignup');
const loginForm = document.getElementById('loginForm');
const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const loginError = document.getElementById('loginError');
const loginSubmit = document.getElementById('loginSubmit');
const signupForm = document.getElementById('signupForm');
const signupName = document.getElementById('signupName');
const signupEmail = document.getElementById('signupEmail');
const signupPassword = document.getElementById('signupPassword');
const signupPassword2 = document.getElementById('signupPassword2');
const signupInvite = document.getElementById('signupInvite');
const signupError = document.getElementById('signupError');
const signupNotice = document.getElementById('signupNotice');
const signupSubmit = document.getElementById('signupSubmit');
const authAccount = document.getElementById('authAccount');
const authAvatar = document.getElementById('authAvatar');
const authAccountName = document.getElementById('authAccountName');
const authAccountEmail = document.getElementById('authAccountEmail');
const authAccountRole = document.getElementById('authAccountRole');
const logoutBtn = document.getElementById('logoutBtn');

const encyGate = document.getElementById('encyGate');
const encyGateTitle = document.getElementById('encyGateTitle');
const encyGateText = document.getElementById('encyGateText');
const encyGateLogin = document.getElementById('encyGateLogin');
const encyGateNote = encyGate?.querySelector('.library-gate-note') || null;
const encyToolbar = document.getElementById('encyToolbar');
const encyTabs = document.getElementById('encyTabs');
const encySearch = document.getElementById('encySearch');
const encyGrid = document.getElementById('encyGrid');
const encyEmpty = document.getElementById('encyEmpty');
const encyClearBtn = document.getElementById('encyClearBtn');
const encyCount = document.getElementById('encyCount');

/* ---------- pemalar ---------- */
const cloudOn = cloudConfigured;
const FILTERS = [
  { key: 'all', label: 'Semua Buku' },
  { key: 'rasmi', label: 'Buku Teks Rasmi' },
  { key: 'tambahan', label: 'Buku Tambahan' },
  { key: 'upload', label: 'Muat Naik Saya', cloudLabel: 'Buku Muat Naik' },
];
const LOCAL_MAX_PDF_BYTES = 150 * 1024 * 1024;
const CLOUD_MAX_PDF_BYTES = 50 * 1024 * 1024;
const DB_NAME = 'hte-education';
const DB_VERSION = 1;
const ENCY_BY_ID = new Map(ENCYCLOPEDIA.map((article) => [article.id, article]));

/* ---------- keadaan ---------- */
const state = {
  filter: 'all',
  query: '',
  uploads: [],
  library: [],
  cloudBooks: [],
  session: null,
  profile: null,
  encyCategory: 'Semua',
  encyQuery: '',
};

let dbPromise = null;
let pickedFile = null;
let toastTimer = null;

let authModalOpen = false;
let authView = 'login';
let authHideTimer = null;
let authReturnFocus = null;
let authSyncToken = 0;
let authStateSeen = false;
let profileLoadedFor = null;
let cloudInitFailed = false;
let lastActivity = Date.now();
let idleSetup = false;

/* ---------- utiliti ---------- */
function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** i;
  return `${value >= 10 || i === 0 ? Math.round(value) : value.toFixed(1)} ${units[i]}`;
}

function showToast(message, tone = '') {
  toastEl.textContent = message;
  toastEl.className = `toast show${tone ? ` ${tone}` : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3600);
}

function roleLabel(role) {
  return role === 'guru' ? 'Guru' : 'Pelajar';
}

function maxUploadBytes() {
  return cloudOn ? CLOUD_MAX_PDF_BYTES : LOCAL_MAX_PDF_BYTES;
}

function canUploadBook() {
  if (!cloudOn) return true;
  return !cloudInitFailed && Boolean(state.session && state.profile && state.profile.role === 'guru');
}

/* ---------- tema ---------- */
function applyTheme(theme, persist = true) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#0b0820' : '#f6f4ff');
  if (persist) {
    try {
      localStorage.setItem('hte-theme', next);
    } catch {
      /* abaikan */
    }
  }
}

function initTheme() {
  document.querySelectorAll('.theme-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  });
  applyTheme(document.documentElement.dataset.theme, false);
}

/* ---------- navigasi mudah alih + pautan aktif ---------- */
function initNav() {
  const setOpen = (open) => {
    siteHeader.classList.toggle('nav-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  };

  menuToggle.addEventListener('click', () => setOpen(!siteHeader.classList.contains('nav-open')));
  mainNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('click', (event) => {
    if (siteHeader.classList.contains('nav-open') && !siteHeader.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });

  const sections = [...document.querySelectorAll('main section[id]')];
  const links = [...document.querySelectorAll('.main-nav .nav-link')];
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
          });
        });
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
  }
}

/* ---------- animasi muncul semasa menatal ---------- */
function initReveal() {
  const items = [...document.querySelectorAll('[data-reveal]')];
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('in'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
  );
  items.forEach((item) => observer.observe(item));
}

/* ---------- IndexedDB (mod demo lama) ---------- */
function openDb() {
  if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB tidak disokong.'));
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('books')) db.createObjectStore('books', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('files')) db.createObjectStore('files', { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Gagal membuka storan.'));
      request.onblocked = () => reject(new Error('Storan sedang digunakan oleh tab lain.'));
    }).catch((error) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

async function idbGetAll(storeName) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const request = tx.objectStore(storeName).getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

async function idbGet(storeName, key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const request = tx.objectStore(storeName).get(key);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

async function idbSaveUpload(meta, file) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['books', 'files'], 'readwrite');
    tx.objectStore('books').put(meta);
    tx.objectStore('files').put({ id: meta.id, blob: file });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan.'));
    tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan.'));
  });
}

async function idbDeleteUpload(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['books', 'files'], 'readwrite');
    tx.objectStore('books').delete(id);
    tx.objectStore('files').delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Gagal memadam.'));
    tx.onabort = () => reject(tx.error || new Error('Transaksi dibatalkan.'));
  });
}

/* =========================================================
   AKAUN / LOG MASUK
   ========================================================= */
function setAuthMessage(el, message) {
  if (!el) return;
  el.textContent = message || '';
  el.hidden = !message;
}

function clearAuthMessages() {
  setAuthMessage(loginError, '');
  setAuthMessage(signupError, '');
  setAuthMessage(signupNotice, '');
}

function friendlyAuthError(error) {
  const message = String(error?.message || error || '').toLowerCase();
  if (message.includes('invalid login credentials')) return 'E-mel atau kata laluan salah.';
  if (message.includes('email not confirmed')) return 'Sila sahkan e-mel anda dahulu. Semak peti mel anda.';
  if (message.includes('user already registered')) return 'E-mel ini sudah didaftarkan. Sila log masuk.';
  if (message.includes('password should be at least')) return 'Kata laluan terlalu pendek. Minimum 6 aksara.';
  if (message.includes('database error')) return 'Pendaftaran gagal: kod jemputan tidak sah atau sudah digunakan.';
  if (message.includes('signups not allowed')) return 'Pendaftaran akaun ditutup oleh pentadbir projek.';
  if (message.includes('rate limit')) return 'Terlalu banyak percubaan. Cuba sebentar lagi.';
  if (message.includes('invalid email') || message.includes('unable to validate email')) return 'Alamat e-mel tidak sah.';
  if (message.includes('fetch') || message.includes('network')) return 'Tiada sambungan Internet. Cuba lagi.';
  return error?.message ? String(error.message) : 'Ralat berlaku. Cuba lagi.';
}

function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return `${parts[0][0] || ''}${parts[1]?.[0] || ''}`.toUpperCase();
}

function renderAuthModalContent() {
  if (!authModalOpen) return;
  const signedIn = Boolean(state.session);

  authTabs.hidden = signedIn;
  authAccount.hidden = !signedIn;
  loginForm.hidden = signedIn || authView !== 'login';
  signupForm.hidden = signedIn || authView !== 'signup';

  const loginActive = !signedIn && authView === 'login';
  const signupActive = !signedIn && authView === 'signup';
  authTabLogin.classList.toggle('is-active', loginActive);
  authTabLogin.setAttribute('aria-selected', String(loginActive));
  authTabSignup.classList.toggle('is-active', signupActive);
  authTabSignup.setAttribute('aria-selected', String(signupActive));

  if (signedIn) {
    const user = state.session.user;
    const name = state.profile?.full_name || user.email || 'Akaun';
    authAccountName.textContent = name;
    authAccountEmail.textContent = user.email || '';
    authAvatar.textContent = initials(name);
    const role = state.profile?.role;
    authAccountRole.textContent = role ? roleLabel(role) : 'Akaun';
    authAccountRole.classList.toggle('role-guru', role === 'guru');
  }
}

function openAuthModal(view = null) {
  if (!cloudOn) return;
  if (cloudInitFailed) {
    showToast('Perkhidmatan log masuk tidak dapat dimuatkan.', 'error');
    return;
  }
  if (!authModal) return;

  authReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  authView = state.session ? 'account' : view === 'signup' ? 'signup' : 'login';
  clearAuthMessages();

  if (authHideTimer) {
    clearTimeout(authHideTimer);
    authHideTimer = null;
  }

  authModal.hidden = false;
  document.body.classList.add('auth-open');
  authModalOpen = true;
  requestAnimationFrame(() => authModal.classList.add('open'));
  renderAuthModalContent();

  const target = state.session ? authClose : authView === 'signup' ? signupName : loginEmail;
  setTimeout(() => target?.focus({ preventScroll: true }), 80);
}

function closeAuthModal() {
  if (!authModal || !authModalOpen) return;
  authModalOpen = false;
  authModal.classList.remove('open');
  document.body.classList.remove('auth-open');

  clearTimeout(authHideTimer);
  authHideTimer = setTimeout(() => {
    if (!authModalOpen) authModal.hidden = true;
  }, 260);

  loginPassword.value = '';
  signupPassword.value = '';
  signupPassword2.value = '';
  clearAuthMessages();

  if (authReturnFocus && document.contains(authReturnFocus)) {
    try {
      authReturnFocus.focus({ preventScroll: true });
    } catch {
      /* abaikan */
    }
  }
  authReturnFocus = null;
}

function trapAuthFocus(event) {
  const focusables = [
    ...authShell.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]'),
  ].filter((el) => el.offsetParent !== null);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function updateAuthUI() {
  if (!cloudOn || cloudInitFailed) {
    authBtn.hidden = true;
    return;
  }
  authBtn.hidden = false;

  if (state.session) {
    const profile = state.profile;
    const displayName = profile?.full_name || state.session.user?.email?.split('@')[0] || 'Akaun';
    const shortName = String(displayName).trim().split(/\s+/)[0] || 'Akaun';
    const role = profile?.role === 'guru' ? 'guru' : 'pelajar';
    authBtnLabel.textContent = shortName;
    authBtn.title = profile?.role ? `${displayName} · ${roleLabel(role)}` : displayName;
    authBtn.setAttribute(
      'aria-label',
      profile?.role ? `Akaun ${displayName}, ${roleLabel(role)}` : `Akaun ${displayName}`,
    );
    authBtn.classList.add('is-signed-in');
  } else {
    authBtnLabel.textContent = 'Log Masuk';
    authBtn.title = 'Log masuk atau daftar';
    authBtn.setAttribute('aria-label', 'Log masuk atau daftar akaun');
    authBtn.classList.remove('is-signed-in');
  }

  if (authModalOpen) renderAuthModalContent();
}

async function signOutLocal() {
  const sb = getClient();
  if (!sb) return false;
  try {
    const { error } = await sb.auth.signOut({ scope: 'local' });
    if (error) {
      console.error('Gagal log keluar:', error);
      showToast('Gagal log keluar. Cuba lagi.', 'error');
      return false;
    }
    return true;
  } catch (error) {
    console.error('Gagal log keluar:', error);
    showToast('Gagal log keluar. Cuba lagi.', 'error');
    return false;
  }
}

async function submitLogin() {
  if (!cloudOn || loginSubmit.disabled) return;
  const sb = getClient();
  if (!sb) {
    setAuthMessage(loginError, 'Perkhidmatan log masuk tidak tersedia.');
    return;
  }

  const email = loginEmail.value.trim().toLowerCase();
  const password = loginPassword.value;

  if (!email || !password) {
    setAuthMessage(loginError, 'Sila isi e-mel dan kata laluan.');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setAuthMessage(loginError, 'Alamat e-mel tidak sah.');
    return;
  }

  setAuthMessage(loginError, '');
  const original = loginSubmit.textContent;
  loginSubmit.disabled = true;
  loginSubmit.textContent = 'Log masuk…';

  try {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    showToast('Log masuk berjaya.', 'success');
    closeAuthModal();
  } catch (error) {
    console.warn('Log masuk gagal:', error?.message || error);
    setAuthMessage(loginError, friendlyAuthError(error));
  } finally {
    loginSubmit.disabled = false;
    loginSubmit.textContent = original;
  }
}

async function submitSignup() {
  if (!cloudOn || signupSubmit.disabled) return;
  const sb = getClient();
  if (!sb) {
    setAuthMessage(signupError, 'Perkhidmatan log masuk tidak tersedia.');
    return;
  }

  const name = signupName.value.trim();
  const email = signupEmail.value.trim().toLowerCase();
  const password = signupPassword.value;
  const password2 = signupPassword2.value;
  const invite = signupInvite.value.trim().toUpperCase();

  setAuthMessage(signupError, '');
  setAuthMessage(signupNotice, '');

  if (!name) {
    setAuthMessage(signupError, 'Sila isi nama penuh.');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setAuthMessage(signupError, 'Alamat e-mel tidak sah.');
    return;
  }
  if (password.length < 6) {
    setAuthMessage(signupError, 'Kata laluan perlu sekurang-kurangnya 6 aksara.');
    return;
  }
  if (password !== password2) {
    setAuthMessage(signupError, 'Kata laluan dan pengesahan tidak sepadan.');
    return;
  }
  if (!invite) {
    setAuthMessage(signupError, 'Sila isi kod jemputan sekolah.');
    return;
  }

  const original = signupSubmit.textContent;
  signupSubmit.disabled = true;
  signupSubmit.textContent = 'Mendaftar…';

  try {
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name, invite_code: invite },
        emailRedirectTo: `${window.location.origin}${window.location.pathname}`,
      },
    });
    if (error) throw error;

    if (data?.session) {
      showToast('Akaun dicipta dan log masuk berjaya.', 'success');
      signupForm.reset();
      closeAuthModal();
    } else {
      setAuthMessage(
        signupNotice,
        'Akaun dicipta. Sila semak e-mel anda untuk pengesahan, kemudian log masuk.',
      );
      loginEmail.value = email;
      signupForm.reset();
      showToast('Akaun dicipta. Semak e-mel anda untuk pengesahan.', 'success');
    }
  } catch (error) {
    console.warn('Pendaftaran gagal:', error?.message || error);
    setAuthMessage(signupError, friendlyAuthError(error));
  } finally {
    signupSubmit.disabled = false;
    signupSubmit.textContent = original;
  }
}

async function handleLogout() {
  if (!cloudOn || logoutBtn.disabled) return;
  const original = logoutBtn.textContent;
  logoutBtn.disabled = true;
  logoutBtn.textContent = 'Log keluar…';
  try {
    const ok = await signOutLocal();
    if (ok) closeAuthModal();
  } finally {
    logoutBtn.disabled = false;
    logoutBtn.textContent = original;
  }
}

function initAuthUI() {
  authBtn.addEventListener('click', () => openAuthModal());
  authClose.addEventListener('click', closeAuthModal);
  authModal.addEventListener('mousedown', (event) => {
    if (event.target === authModal) closeAuthModal();
  });

  authTabs.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-auth-tab]');
    if (!tab || state.session) return;
    authView = tab.dataset.authTab === 'signup' ? 'signup' : 'login';
    clearAuthMessages();
    renderAuthModalContent();
    setTimeout(() => (authView === 'signup' ? signupName : loginEmail)?.focus({ preventScroll: true }), 60);
  });

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    void submitLogin();
  });
  signupForm.addEventListener('submit', (event) => {
    event.preventDefault();
    void submitSignup();
  });
  logoutBtn.addEventListener('click', () => {
    void handleLogout();
  });

  libraryGateLogin.addEventListener('click', () => openAuthModal('login'));
  encyGateLogin.addEventListener('click', () => openAuthModal('login'));
  uploadLockedBtn.addEventListener('click', () => openAuthModal(state.session ? 'account' : 'login'));

  document.addEventListener('keydown', (event) => {
    if (!authModalOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeAuthModal();
      return;
    }
    if (event.key === 'Tab') trapAuthFocus(event);
  });
}

function setupIdleLogout() {
  if (idleSetup) return;
  idleSetup = true;
  const minutes = Number(IDLE_LOGOUT_MINUTES) || 0;
  if (minutes <= 0) return;

  const markActivity = () => {
    lastActivity = Date.now();
  };

  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((type) => {
    window.addEventListener(type, markActivity, { passive: true });
  });
  document.addEventListener('scroll', markActivity, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void checkIdle();
  });
  window.setInterval(() => {
    void checkIdle();
  }, 30_000);
}

async function checkIdle() {
  const minutes = Number(IDLE_LOGOUT_MINUTES) || 0;
  if (!minutes || !state.session) return;
  if (Date.now() - lastActivity < minutes * 60_000) return;

  lastActivity = Date.now();
  const ok = await signOutLocal();
  if (ok) showToast('Sesi tamat kerana tidak aktif. Sila log masuk semula.');
}

/* =========================================================
   PERPUSTAKAAN & BUKU AWAN
   ========================================================= */
function matchesFilter(book, filter) {
  if (filter === 'all') return true;
  if (filter === 'upload') {
    return book.type === 'upload' || book.type === 'cloud' || book.category === 'upload';
  }
  return book.category === filter || book.categoryBase === filter;
}

function matchesQuery(book, query) {
  if (!query) return true;
  const haystack = [
    book.title,
    book.subject,
    book.level,
    book.desc,
    book.badge,
    book.category,
    book.categoryBase,
    book.fileName,
    book.pagesLabel,
    book.uploaderName,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

function mapCloudBook(row) {
  if (!row) return null;
  const category = row.category === 'rasmi' ? 'rasmi' : 'tambahan';
  const uploader = row.uploader_name || 'Guru';
  return {
    id: row.id,
    title: row.title || 'Tanpa tajuk',
    subject: row.subject || 'Umum',
    level: row.level || 'Muat Naik Guru',
    category,
    categoryBase: category,
    badge: category === 'rasmi' ? 'Buku Teks Rasmi' : 'Buku Tambahan',
    type: 'cloud',
    desc: `Dimuat naik oleh ${uploader}${row.file_name ? ` · ${row.file_name}` : ''}`,
    pagesLabel: formatBytes(row.file_size || 0),
    cover: category === 'rasmi' ? ['#312e81', '#7c3aed'] : ['#0e7490', '#0ea5e9'],
    glyph: '📄',
    filePath: row.file_path,
    fileName: row.file_name || null,
    fileSize: row.file_size || 0,
    uploadedBy: row.uploaded_by || null,
    uploaderName: uploader,
    createdAt: row.created_at || null,
    source: null,
  };
}

function bookCardHtml(book) {
  const cover = book.cover || ['#6d28d9', '#db2777'];
  const badge = book.badge || '';
  const isCloud = book.type === 'cloud';
  const canDelete = cloudOn
    ? isCloud && state.profile?.role === 'guru'
    : book.type === 'upload';
  const typeLabel = book.type === 'interactive' ? 'Animasi' : isCloud ? 'PDF · Awan' : 'PDF';
  const metaHtml = [book.level, book.pagesLabel]
    .filter(Boolean)
    .map((value) => `<span>${escapeHtml(value)}</span>`)
    .join('');

  return `
    <article class="book-card" data-book-id="${escapeHtml(book.id)}" tabindex="0" role="button" aria-label="Baca ${escapeHtml(book.title)}">
      <div class="book-cover" style="--c1:${cover[0]};--c2:${cover[1]}">
        <span class="cover-noise" aria-hidden="true"></span>
        <span class="book-badge">${escapeHtml(badge)}</span>
        <span class="book-type">${typeLabel}</span>
        <span class="cover-glyph" aria-hidden="true">${book.glyph || '📘'}</span>
        <div class="cover-text">
          <span class="cover-subject">${escapeHtml(book.subject || '')}</span>
          <h3 class="cover-title">${escapeHtml(book.title)}</h3>
        </div>
      </div>
      <div class="book-body">
        <div class="book-meta">${metaHtml}</div>
        <p class="book-desc">${escapeHtml(book.desc || '')}</p>
        <div class="book-foot">
          <span class="book-cta">Baca sekarang <span aria-hidden="true">→</span></span>
          ${canDelete ? `<button class="book-delete" type="button" data-action="delete-upload" aria-label="Padam ${escapeHtml(book.title)}" title="Padam buku">🗑</button>` : ''}
        </div>
      </div>
    </article>`;
}

function uploadCtaHtml() {
  return `
    <button class="upload-cta" type="button" data-action="go-upload">
      <span class="upload-cta-icon" aria-hidden="true">+</span>
      <strong>Muat Naik Buku</strong>
      <span class="upload-cta-sub">Tambah fail PDF ke perpustakaan anda</span>
    </button>`;
}

function renderLibraryGate(mode) {
  if (!libraryGate) return;
  libraryGate.hidden = mode === 'hidden';
  if (mode === 'hidden') return;

  if (libraryGateNote) libraryGateNote.hidden = mode !== 'login';
  libraryGateLogin.hidden = mode !== 'login';

  if (mode === 'error') {
    libraryGateTitle.textContent = 'Perkhidmatan log masuk tidak dapat dimuatkan';
    libraryGateText.textContent = 'Pustaka Supabase gagal dimuatkan. Semak sambungan Internet dan muat semula halaman.';
  } else if (mode === 'loading') {
    libraryGateTitle.textContent = 'Menyemak sesi log masuk…';
    libraryGateText.textContent = 'Sila tunggu sebentar.';
  } else {
    libraryGateTitle.textContent = 'Log masuk untuk membuka perpustakaan';
    libraryGateText.textContent = 'Untuk keselamatan pelajar, semua buku hanya boleh dibaca selepas log masuk.';
  }
}

function articleMinutes(article) {
  const words = article.html
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function encyCardHtml(article) {
  const [color1, color2] = article.colors || ['#4338ca', '#0ea5e9'];
  const minutes = articleMinutes(article);
  return `
    <button class="ency-card" type="button" data-article-id="${escapeHtml(article.id)}" aria-label="Baca ${escapeHtml(article.title)}">
      <span class="ency-card-icon" style="--ec1:${color1};--ec2:${color2}" aria-hidden="true">${escapeHtml(article.icon || '📘')}</span>
      <span class="ency-card-body">
        <span class="ency-card-meta">${escapeHtml(article.category)} · ${minutes} minit</span>
        <strong class="ency-card-title">${escapeHtml(article.title)}</strong>
        <span class="ency-card-summary">${escapeHtml(article.summary)}</span>
        <span class="ency-card-cta">Baca <span aria-hidden="true">→</span></span>
      </span>
    </button>`;
}

function renderEncyclopediaGate(mode) {
  if (!encyGate) return;
  encyGate.hidden = mode === 'hidden';
  if (mode === 'hidden') return;

  if (encyGateNote) encyGateNote.hidden = mode !== 'login';
  encyGateLogin.hidden = mode !== 'login';

  if (mode === 'error') {
    encyGateTitle.textContent = 'Ensiklopedia tidak dapat dimuatkan';
    encyGateText.textContent = 'Perkhidmatan log masuk tidak tersedia. Semak sambungan Internet dan muat semula halaman.';
  } else if (mode === 'loading') {
    encyGateTitle.textContent = 'Menyemak sesi log masuk…';
    encyGateText.textContent = 'Sila tunggu sebentar.';
  } else {
    encyGateTitle.textContent = 'Log masuk untuk membuka ensiklopedia';
    encyGateText.textContent = 'Kandungan pembelajaran memerlukan akaun pelajar atau guru.';
  }
}

function refreshEncyclopediaAccess() {
  if (!encyGate) return;
  const locked = cloudOn && !state.session;
  if (locked) {
    renderEncyclopediaGate(cloudInitFailed ? 'error' : 'login');
    encyToolbar.hidden = true;
    encyTabs.innerHTML = '';
    encyGrid.innerHTML = '';
    encyGrid.hidden = true;
    encyEmpty.hidden = true;
    return;
  }
  renderEncyclopediaGate('hidden');
  encyToolbar.hidden = false;
  renderEncyTabs();
  renderEncyGrid();
}

function renderEncyTabs() {
  const categories = ['Semua', ...ENCYCLOPEDIA_CATEGORIES];
  const counts = {
    Semua: ENCYCLOPEDIA.length,
    ...Object.fromEntries(
      ENCYCLOPEDIA_CATEGORIES.map((category) => [
        category,
        ENCYCLOPEDIA.filter((article) => article.category === category).length,
      ]),
    ),
  };

  encyTabs.innerHTML = categories
    .map((category) => {
      const active = state.encyCategory === category;
      return `<button class="filter-tab${active ? ' is-active' : ''}" type="button" role="tab" aria-selected="${active}" data-ency-category="${escapeHtml(category)}">${escapeHtml(category)}<span class="tab-count">${counts[category]}</span></button>`;
    })
    .join('');
}

function renderEncyGrid() {
  const query = state.encyQuery.toLowerCase();
  const filtered = ENCYCLOPEDIA.filter((article) => {
    if (state.encyCategory !== 'Semua' && article.category !== state.encyCategory) return false;
    if (!query) return true;
    const haystack = `${article.title} ${article.category} ${article.summary} ${article.keywords}`.toLowerCase();
    return query
      .split(/\s+/)
      .filter(Boolean)
      .every((term) => haystack.includes(term));
  });

  encyGrid.innerHTML = filtered.map(encyCardHtml).join('');
  const empty = filtered.length === 0;
  encyEmpty.hidden = !empty;
  encyGrid.hidden = empty;
}

async function openEncyclopediaArticle(id) {
  if (cloudOn && !state.session) {
    showToast('Sila log masuk untuk membuka ensiklopedia.', 'error');
    openAuthModal('login');
    return;
  }

  const article = ENCY_BY_ID.get(id);
  if (!article) return;

  await openBook({
    id: article.id,
    title: article.title,
    badge: `Ensiklopedia · ${article.category}`,
    category: 'encyclopedia',
    type: 'interactive',
    pages: [{ title: article.title, html: article.html }],
  });
}

function initEncyclopediaEvents() {
  if (encyCount) encyCount.textContent = String(ENCYCLOPEDIA.length);

  encyTabs.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-ency-category]');
    if (!tab) return;
    state.encyCategory = tab.dataset.encyCategory;
    renderEncyTabs();
    renderEncyGrid();
  });

  encySearch.addEventListener('input', () => {
    state.encyQuery = encySearch.value.trim();
    renderEncyGrid();
  });

  encyClearBtn.addEventListener('click', () => {
    state.encyQuery = '';
    state.encyCategory = 'Semua';
    encySearch.value = '';
    renderEncyTabs();
    renderEncyGrid();
    encySearch.focus();
  });

  encyGrid.addEventListener('click', (event) => {
    const card = event.target.closest('[data-article-id]');
    if (card) void openEncyclopediaArticle(card.dataset.articleId);
  });
}

function renderTabs() {
  const counts = Object.fromEntries(
    FILTERS.map((filter) => [filter.key, state.library.filter((book) => matchesFilter(book, filter.key)).length]),
  );
  filterTabs.innerHTML = FILTERS.map((filter) => {
    const active = state.filter === filter.key;
    const label = cloudOn && filter.cloudLabel ? filter.cloudLabel : filter.label;
    return `<button class="filter-tab${active ? ' is-active' : ''}" type="button" role="tab" aria-selected="${active}" data-filter="${filter.key}">${label}<span class="tab-count">${counts[filter.key]}</span></button>`;
  }).join('');
}

function renderGrid() {
  if (cloudOn && !state.session) {
    booksGrid.hidden = true;
    emptyState.hidden = true;
    return;
  }

  const filtered = state.library.filter((book) => matchesFilter(book, state.filter) && matchesQuery(book, state.query));
  const showUploadCard =
    canUploadBook() && (state.filter === 'all' || state.filter === 'upload') && !state.query;

  const cards = filtered.map(bookCardHtml);
  if (showUploadCard) cards.push(uploadCtaHtml());

  booksGrid.innerHTML = cards.join('');
  const isEmpty = filtered.length === 0 && !showUploadCard;
  emptyState.hidden = !isEmpty;
  booksGrid.hidden = isEmpty;
}

function refreshLibrary() {
  refreshEncyclopediaAccess();

  if (cloudOn) {
    const cloudBooks = state.cloudBooks.map(mapCloudBook).filter(Boolean);
    state.library = [...BOOKS, ...cloudBooks];
  } else {
    const uploadBooks = state.uploads.map((upload) => ({
      ...upload,
      category: 'upload',
      categoryBase: upload.category,
      badge: 'Muat Naik Saya',
      level: upload.level || (upload.category === 'rasmi' ? 'Buku Teks Rasmi' : 'Buku Tambahan'),
      pagesLabel: formatBytes(upload.size),
      desc: `Fail PDF yang dimuat naik oleh guru · ${upload.fileName || 'fail.pdf'}`,
      cover: ['#312e81', '#7c3aed'],
      glyph: '📄',
      type: 'upload',
      pages: null,
    }));
    state.library = [...BOOKS, ...uploadBooks];
  }

  const locked = cloudOn && !state.session;
  if (locked) {
    renderLibraryGate(cloudInitFailed ? 'error' : 'login');
    libraryToolbar.hidden = true;
    filterTabs.innerHTML = '';
    booksGrid.innerHTML = '';
    booksGrid.hidden = true;
    emptyState.hidden = true;
    return;
  }

  renderLibraryGate('hidden');
  libraryToolbar.hidden = false;
  libraryToolbar.classList.add('in');
  renderTabs();
  renderGrid();
}

async function loadUploads() {
  try {
    const rows = await idbGetAll('books');
    state.uploads = rows
      .filter((row) => row && row.type === 'upload')
      .sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
  } catch (error) {
    console.warn('Storan tempatan tidak tersedia:', error);
    state.uploads = [];
  }
  refreshLibrary();
}

async function reloadCloudBooks() {
  if (!cloudOn || !state.session) {
    state.cloudBooks = [];
    return false;
  }
  try {
    state.cloudBooks = await fetchCloudBooks();
    return true;
  } catch (error) {
    console.warn('Gagal memuatkan buku awan:', error);
    return false;
  }
}

async function applyAuthSession(session) {
  const nextSession = session || null;
  const nextId = nextSession?.user?.id || null;
  const prevId = state.session?.user?.id || null;
  const token = ++authSyncToken;

  state.session = nextSession;

  if (!nextId) {
    state.profile = null;
    state.cloudBooks = [];
    profileLoadedFor = null;
    if (isReaderOpen()) closeReader();
    if (authModalOpen) closeAuthModal();
    updateAuthUI();
    updateUploadAccess();
    refreshLibrary();
    return;
  }

  if (prevId !== nextId) lastActivity = Date.now();

  if (prevId !== nextId || profileLoadedFor !== nextId) {
    state.profile = null;
    state.cloudBooks = [];
    updateAuthUI();
    updateUploadAccess();
    refreshLibrary();

    let profile = null;
    try {
      profile = await fetchProfile(nextId);
    } catch (error) {
      console.warn('Gagal memuatkan profil:', error);
    }
    if (token !== authSyncToken) return;

    state.profile = profile;
    profileLoadedFor = nextId;
    updateAuthUI();
    updateUploadAccess();
    refreshLibrary();

    let books = null;
    try {
      books = await fetchCloudBooks();
    } catch (error) {
      console.warn('Gagal memuatkan buku awan:', error);
    }
    if (token !== authSyncToken) return;

    if (books) state.cloudBooks = books;
    else showToast('Gagal memuatkan buku awan. Cuba muat semula.', 'error');

    updateAuthUI();
    updateUploadAccess();
    refreshLibrary();
    await openFromUrl();
    return;
  }

  updateAuthUI();
  updateUploadAccess();
  refreshLibrary();
}

function failCloudInit() {
  cloudInitFailed = true;
  updateAuthUI();
  updateUploadAccess();
  refreshLibrary();
}

async function initCloudAuth() {
  if (!cloudOn) return;

  renderLibraryGate('loading');
  renderEncyclopediaGate('loading');
  libraryToolbar.hidden = true;
  booksGrid.hidden = true;
  emptyState.hidden = true;
  encyToolbar.hidden = true;
  encyTabs.innerHTML = '';
  encyGrid.innerHTML = '';
  encyGrid.hidden = true;
  encyEmpty.hidden = true;
  updateUploadAccess();

  if (cloudLibraryMissing) {
    failCloudInit();
    return;
  }

  const sb = getClient();
  if (!sb) {
    failCloudInit();
    return;
  }

  setupIdleLogout();

  sb.auth.onAuthStateChange((event, session) => {
    authStateSeen = true;
    window.setTimeout(() => {
      void applyAuthSession(session);
    }, 0);
  });

  // Jaring keselamatan: jika INITIAL_SESSION tidak tiba, ambil sesi secara manual.
  window.setTimeout(async () => {
    if (authStateSeen) return;
    try {
      const { data } = await sb.auth.getSession();
      if (!authStateSeen) await applyAuthSession(data?.session || null);
    } catch (error) {
      console.warn('Gagal menyemak sesi:', error);
      if (!authStateSeen) await applyAuthSession(null);
    }
  }, 1200);
}

/* =========================================================
   BUKA / PADAM BUKU
   ========================================================= */
async function openLibraryBook(bookOrId, options = {}) {
  if (cloudOn && !state.session) {
    showToast('Sila log masuk untuk membuka buku.', 'error');
    openAuthModal('login');
    return;
  }

  const id = typeof bookOrId === 'string' ? bookOrId : bookOrId.id;
  let book =
    state.library.find((item) => item.id === id) ||
    (typeof bookOrId === 'object' ? bookOrId : BOOKS.find((item) => item.id === id));
  if (!book) return;

  if (book.type === 'upload') {
    try {
      const record = await idbGet('files', book.id);
      if (!record?.blob) throw new Error('Fail PDF tidak ditemui.');
      book = { ...book, source: { blob: record.blob } };
    } catch (error) {
      console.error('Gagal membaca fail:', error);
      showToast('Fail PDF tidak dapat dibaca. Cuba muat naik semula.', 'error');
      return;
    }
  } else if (book.type === 'cloud') {
    try {
      const signedUrl = await createBookSignedUrl(book.filePath, 3600);
      book = { ...book, source: { url: signedUrl } };
    } catch (error) {
      console.error('Gagal membuka buku awan:', error);
      showToast('Gagal membuka buku awan. Cuba lagi.', 'error');
      return;
    }
  }

  await openBook(book, options);
}

async function deleteUpload(id) {
  const book = state.library.find((item) => item.id === id);
  if (!book) return;
  if (!window.confirm(`Padam "${book.title}" daripada perpustakaan?`)) return;

  try {
    await idbDeleteUpload(id);
    state.uploads = state.uploads.filter((upload) => upload.id !== id);
    refreshLibrary();
    showToast('Buku dipadam.', 'success');
  } catch (error) {
    console.error(error);
    showToast('Gagal memadam buku. Cuba lagi.', 'error');
  }
}

async function deleteCloudBook(book) {
  if (!canUploadBook()) {
    showToast('Hanya guru yang log masuk boleh memadam buku awan.', 'error');
    return;
  }
  if (!window.confirm(`Padam "${book.title}" daripada perpustakaan awan?`)) return;

  try {
    await deleteBookFromCloud({ id: book.id, filePath: book.filePath });
    state.cloudBooks = state.cloudBooks.filter((item) => item.id !== book.id);
    refreshLibrary();
    showToast('Buku awan dipadam.', 'success');
  } catch (error) {
    console.error('Gagal memadam buku awan:', error);
    showToast('Gagal memadam buku awan. Cuba lagi.', 'error');
  }
}

async function deleteBook(id) {
  const book = state.library.find((item) => item.id === id);
  if (!book) return;
  if (book.type === 'cloud') {
    await deleteCloudBook(book);
    return;
  }
  await deleteUpload(id);
}

function initLibraryEvents() {
  filterTabs.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-filter]');
    if (!tab) return;
    state.filter = tab.dataset.filter;
    renderTabs();
    renderGrid();
  });

  bookSearch.addEventListener('input', () => {
    state.query = bookSearch.value.trim();
    renderGrid();
  });

  clearSearchBtn.addEventListener('click', () => {
    bookSearch.value = '';
    state.query = '';
    renderGrid();
    bookSearch.focus();
  });

  booksGrid.addEventListener('click', (event) => {
    const deleteBtn = event.target.closest('[data-action="delete-upload"]');
    if (deleteBtn) {
      const card = deleteBtn.closest('[data-book-id]');
      if (card) void deleteBook(card.dataset.bookId);
      return;
    }

    const uploadCta = event.target.closest('[data-action="go-upload"]');
    if (uploadCta) {
      document.getElementById('muat-naik')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => dropzone?.focus({ preventScroll: true }), 500);
      return;
    }

    const card = event.target.closest('[data-book-id]');
    if (card) void openLibraryBook(card.dataset.bookId);
  });

  booksGrid.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.target.closest('[data-action="delete-upload"]')) return;
    const card = event.target.closest('[data-book-id]');
    if (card && event.target === card) {
      event.preventDefault();
      void openLibraryBook(card.dataset.bookId);
    }
  });
}

/* =========================================================
   MUAT NAIK
   ========================================================= */
function clearPickedFile() {
  pickedFile = null;
  pdfInput.value = '';
  dropzone.hidden = false;
  filePicked.hidden = true;
  fileNameEl.textContent = '';
  fileSizeEl.textContent = '';
  uploadSubmit.disabled = true;
  uploadHint.textContent = 'Pilih fail PDF dahulu.';
}

function setPickedFile(file) {
  if (!file) return;
  if (cloudOn && !canUploadBook()) {
    showToast('Hanya guru yang log masuk boleh memuat naik buku.', 'error');
    return;
  }

  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  if (!isPdf) {
    showToast('Hanya fail PDF dibenarkan.', 'error');
    return;
  }
  if (file.size > maxUploadBytes()) {
    showToast(`Fail terlalu besar. Had ialah ${formatBytes(maxUploadBytes())}.`, 'error');
    return;
  }

  pickedFile = file;
  fileNameEl.textContent = file.name || 'fail.pdf';
  fileSizeEl.textContent = formatBytes(file.size);
  dropzone.hidden = true;
  filePicked.hidden = false;
  uploadSubmit.disabled = false;
  uploadHint.textContent = cloudOn
    ? 'Sedia untuk dimuat naik ke awan.'
    : 'Sedia untuk dimuat naik ke perpustakaan.';

  if (!bookTitleInput.value.trim()) {
    bookTitleInput.value = (file.name || '')
      .replace(/\.pdf$/i, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 90);
  }
}

function friendlyUploadError(error) {
  const message = String(error?.message || error || '').toLowerCase();
  if (message.includes('row-level security') || message.includes('new row violates')) {
    return 'Akaun anda bukan guru atau sesi telah tamat. Sila log masuk semula.';
  }
  if (message.includes('bucket') || message.includes('not found')) {
    return 'Storan buku belum disediakan. Sila jalankan schema.sql Supabase.';
  }
  if (message.includes('payload') || message.includes('too large') || message.includes('exceeded')) {
    return 'Fail terlalu besar untuk had storan.';
  }
  if (message.includes('duplicate') || message.includes('already exists')) {
    return 'Fail ini sudah wujud. Cuba muat naik semula.';
  }
  return 'Gagal memuat naik buku. Cuba lagi.';
}

function updateUploadAccess() {
  if (!cloudOn) {
    uploadForm.classList.remove('is-locked');
    uploadLocked.hidden = true;
    return;
  }

  const allowed = canUploadBook();
  uploadForm.classList.toggle('is-locked', !allowed);
  uploadLocked.hidden = allowed;
  if (allowed) return;

  if (cloudInitFailed) {
    uploadLockedTitle.textContent = 'Log masuk tidak tersedia';
    uploadLockedText.textContent = 'Perkhidmatan log masuk tidak dapat dimuatkan. Sila muat semula halaman.';
    uploadLockedBtn.hidden = true;
  } else if (!state.session) {
    uploadLockedTitle.textContent = 'Log masuk sebagai guru';
    uploadLockedText.textContent = 'Hanya akaun guru yang log masuk boleh memuat naik buku ke awan.';
    uploadLockedBtn.hidden = false;
    uploadLockedBtn.textContent = 'Log Masuk';
  } else if (!state.profile) {
    const failed = profileLoadedFor === state.session.user.id;
    uploadLockedTitle.textContent = failed ? 'Profil tidak dapat dimuatkan' : 'Memuatkan profil…';
    uploadLockedText.textContent = failed
      ? 'Sila muat semula halaman atau hubungi admin sekolah.'
      : 'Sila tunggu sebentar.';
    uploadLockedBtn.hidden = true;
  } else {
    uploadLockedTitle.textContent = 'Akaun pelajar tidak boleh memuat naik';
    uploadLockedText.textContent = 'Hanya guru boleh memuat naik buku. Anda masih boleh membaca semua buku.';
    uploadLockedBtn.hidden = false;
    uploadLockedBtn.textContent = 'Tukar Akaun';
  }
}

function updateUploadStorageNote() {
  if (!uploadStorageNote) return;
  if (!cloudOn) return;
  uploadStorageNote.innerHTML =
    '<strong>Storan awan:</strong> Fail PDF dimuat naik ke bucket peribadi Supabase. Hanya guru yang log masuk boleh memuat naik; semua akaun yang log masuk boleh membaca melalui pautan sementara. Had fail: 50 MB.';
}

function initUpload() {
  dropzone.addEventListener('click', () => pdfInput.click());
  dropzone.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pdfInput.click();
    }
  });

  pdfInput.addEventListener('change', () => {
    const file = pdfInput.files?.[0];
    if (file) setPickedFile(file);
  });

  removeFileBtn.addEventListener('click', clearPickedFile);

  const hasFiles = (event) => Array.from(event.dataTransfer?.types || []).includes('Files');
  window.addEventListener('dragover', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    if (dropzone.contains(event.target)) dropzone.classList.add('dragging');
  });
  window.addEventListener('dragleave', (event) => {
    if (!hasFiles(event)) return;
    if (!dropzone.contains(event.relatedTarget)) dropzone.classList.remove('dragging');
  });
  window.addEventListener('drop', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dropzone.classList.remove('dragging');
    if (dropzone.contains(event.target)) {
      const file = event.dataTransfer?.files?.[0];
      if (file) setPickedFile(file);
    }
  });

  uploadForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (cloudOn && !canUploadBook()) {
      showToast('Hanya guru yang log masuk boleh memuat naik buku.', 'error');
      return;
    }

    if (!pickedFile) {
      showToast('Sila pilih fail PDF dahulu.', 'error');
      return;
    }

    const title = bookTitleInput.value.trim();
    if (!title) {
      showToast('Sila isi tajuk buku.', 'error');
      bookTitleInput.focus();
      return;
    }

    const subject = bookSubjectInput.value || 'Lain-lain';
    const level = bookLevelInput?.value.trim() || '';
    const category = uploadForm.querySelector('input[name="category"]:checked')?.value || 'rasmi';

    uploadSubmit.disabled = true;

    if (cloudOn) {
      uploadSubmit.textContent = 'Memuat naik ke awan…';
      uploadHint.textContent = 'Sedang memuat naik fail ke Supabase…';

      try {
        await uploadBookToCloud({
          file: pickedFile,
          title,
          subject,
          level,
          category,
          user: state.session.user,
          uploaderName: state.profile?.full_name || state.session.user.email || '',
        });

        uploadForm.reset();
        clearPickedFile();
        state.filter = 'upload';
        const loaded = await reloadCloudBooks();
        refreshLibrary();
        showToast(
          loaded ? 'Buku berjaya dimuat naik ke awan!' : 'Buku dimuat naik, tetapi senarai perlu dimuat semula.',
          'success',
        );
        document.getElementById('perpustakaan')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (error) {
        console.error('Gagal memuat naik buku awan:', error);
        showToast(friendlyUploadError(error), 'error');
        uploadHint.textContent = 'Gagal memuat naik. Cuba lagi.';
      } finally {
        uploadSubmit.textContent = 'Muat Naik & Tambah ke Perpustakaan';
        uploadSubmit.disabled = !pickedFile || !canUploadBook();
      }
      return;
    }

    const meta = {
      id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: 'upload',
      title,
      subject,
      level,
      category,
      fileName: pickedFile.name || 'fail.pdf',
      size: pickedFile.size,
      addedAt: Date.now(),
    };

    uploadSubmit.textContent = 'Menyimpan buku…';
    uploadHint.textContent = 'Sedang menyimpan fail di peranti…';

    try {
      await idbSaveUpload(meta, pickedFile);
      state.uploads = [meta, ...state.uploads];
      uploadForm.reset();
      clearPickedFile();
      state.filter = 'upload';
      refreshLibrary();
      showToast('Buku berjaya ditambah ke perpustakaan!', 'success');
      document.getElementById('perpustakaan')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      console.error('Gagal menyimpan buku:', error);
      showToast('Gagal menyimpan buku. Pastikan ruang storan mencukupi dan cuba lagi.', 'error');
      uploadHint.textContent = 'Gagal menyimpan. Cuba lagi.';
    } finally {
      uploadSubmit.textContent = 'Muat Naik & Tambah ke Perpustakaan';
      uploadSubmit.disabled = !pickedFile;
    }
  });
}

/* ---------- pautan dalaman (deep link) ---------- */
function syncUrl(bookId, pageIndex = 0) {
  try {
    const url = new URL(window.location.href);
    if (bookId) {
      url.searchParams.set('buku', bookId);
      url.searchParams.set('halaman', String(pageIndex + 1));
    } else {
      url.searchParams.delete('buku');
      url.searchParams.delete('halaman');
    }
    window.history.replaceState(null, '', url);
  } catch {
    /* file:// atau pelayar lama — abaikan */
  }
}

async function openFromUrl() {
  if (cloudOn && !state.session) return;
  const params = new URLSearchParams(window.location.search);
  const bookId = params.get('buku');
  if (!bookId) return;

  if (ENCY_BY_ID.has(bookId)) {
    await openEncyclopediaArticle(bookId);
    return;
  }

  const book = state.library.find((item) => item.id === bookId);
  if (!book) return;
  const page = Math.max(0, (Number.parseInt(params.get('halaman'), 10) || 1) - 1);
  await openLibraryBook(book, { page });
}

/* ---------- pendaftaran PWA ---------- */
function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (!['https:', 'http:'].includes(window.location.protocol)) return;
  navigator.serviceWorker.register('./sw.js').catch((error) => {
    console.warn('Service worker tidak didaftarkan:', error);
  });
}

/* ---------- permulaan ---------- */
async function init() {
  initTheme();
  initNav();
  initReveal();
  initReader({
    onChange: (bookId, pageIndex) => syncUrl(bookId, pageIndex),
    onClose: () => syncUrl(null),
  });
  initLibraryEvents();
  initEncyclopediaEvents();
  initUpload();
  initAuthUI();

  heroDemoBtn?.addEventListener('click', () => {
    if (cloudOn && !state.session) {
      showToast('Sila log masuk untuk cuba demo.', '');
      openAuthModal('login');
      return;
    }
    const demo = BOOKS.find((book) => book.id === 'math-fractions') || BOOKS.find((book) => book.type === 'interactive');
    if (demo) void openLibraryBook(demo);
  });

  if (cloudOn) {
    updateUploadStorageNote();
    await initCloudAuth();
  } else {
    await loadUploads();
    await openFromUrl();
  }

  if (document.readyState === 'complete') {
    registerServiceWorker();
  } else {
    window.addEventListener('load', registerServiceWorker, { once: true });
  }
}

init().catch((error) => {
  console.error('Ralat permulaan aplikasi:', error);
  showToast('Aplikasi mengalami ralat. Sila muat semula halaman.', 'error');
});
