/* =========================================================
   HIGHTECH EDUCATION — aplikasi utama
   ========================================================= */
import { BOOKS } from './books.js';
import { initReader, openBook } from './reader.js';

/* ---------- rujukan DOM ---------- */
const filterTabs = document.getElementById('filterTabs');
const booksGrid = document.getElementById('booksGrid');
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
const uploadSubmit = document.getElementById('uploadSubmit');
const uploadHint = document.getElementById('uploadHint');

/* ---------- pemalar ---------- */
const FILTERS = [
  { key: 'all', label: 'Semua Buku' },
  { key: 'rasmi', label: 'Buku Teks Rasmi' },
  { key: 'tambahan', label: 'Buku Tambahan' },
  { key: 'upload', label: 'Muat Naik Saya' },
];
const MAX_PDF_BYTES = 150 * 1024 * 1024;
const DB_NAME = 'hte-education';
const DB_VERSION = 1;

/* ---------- keadaan ---------- */
const state = {
  filter: 'all',
  query: '',
  uploads: [],
  library: [],
};

let dbPromise = null;
let pickedFile = null;
let toastTimer = null;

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

/* ---------- IndexedDB ---------- */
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

/* ---------- perpustakaan ---------- */
function matchesFilter(book, filter) {
  if (filter === 'all') return true;
  if (filter === 'upload') return book.type === 'upload' || book.category === 'upload';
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

function bookCardHtml(book) {
  const cover = book.cover || ['#6d28d9', '#db2777'];
  const badge = book.badge || '';
  const typeLabel = book.type === 'interactive' ? 'Animasi' : 'PDF';
  const isUpload = book.type === 'upload';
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
          ${isUpload ? `<button class="book-delete" type="button" data-action="delete-upload" aria-label="Padam ${escapeHtml(book.title)}" title="Padam buku">🗑</button>` : ''}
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

function renderTabs() {
  const counts = Object.fromEntries(FILTERS.map((filter) => [filter.key, state.library.filter((book) => matchesFilter(book, filter.key)).length]));
  filterTabs.innerHTML = FILTERS.map((filter) => {
    const active = state.filter === filter.key;
    return `<button class="filter-tab${active ? ' is-active' : ''}" type="button" role="tab" aria-selected="${active}" data-filter="${filter.key}">${filter.label}<span class="tab-count">${counts[filter.key]}</span></button>`;
  }).join('');
}

function renderGrid() {
  const filtered = state.library.filter((book) => matchesFilter(book, state.filter) && matchesQuery(book, state.query));
  const showUploadCard = (state.filter === 'all' || state.filter === 'upload') && !state.query;

  const cards = filtered.map(bookCardHtml);
  if (showUploadCard) cards.push(uploadCtaHtml());

  booksGrid.innerHTML = cards.join('');
  const isEmpty = filtered.length === 0 && !showUploadCard;
  emptyState.hidden = !isEmpty;
  booksGrid.hidden = isEmpty;
}

function refreshLibrary() {
  const uploadBooks = state.uploads.map((upload) => ({
    ...upload,
    category: 'upload',
    categoryBase: upload.category,
    badge: 'Muat Naik Saya',
    level: upload.category === 'rasmi' ? 'Buku Teks Rasmi' : 'Buku Tambahan',
    pagesLabel: formatBytes(upload.size),
    desc: `Fail PDF yang dimuat naik oleh guru · ${upload.fileName || 'fail.pdf'}`,
    cover: ['#312e81', '#7c3aed'],
    glyph: '📄',
    type: 'upload',
    pages: null,
  }));
  state.library = [...BOOKS, ...uploadBooks];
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

async function openLibraryBook(bookOrId, options = {}) {
  const id = typeof bookOrId === 'string' ? bookOrId : bookOrId.id;
  let book = state.library.find((item) => item.id === id);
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
      if (card) deleteUpload(card.dataset.bookId);
      return;
    }

    const uploadCta = event.target.closest('[data-action="go-upload"]');
    if (uploadCta) {
      document.getElementById('muat-naik')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => dropzone?.focus({ preventScroll: true }), 500);
      return;
    }

    const card = event.target.closest('[data-book-id]');
    if (card) openLibraryBook(card.dataset.bookId);
  });

  booksGrid.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.target.closest('[data-action="delete-upload"]')) return;
    const card = event.target.closest('[data-book-id]');
    if (card && event.target === card) {
      event.preventDefault();
      openLibraryBook(card.dataset.bookId);
    }
  });
}

/* ---------- muat naik ---------- */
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
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  if (!isPdf) {
    showToast('Hanya fail PDF dibenarkan.', 'error');
    return;
  }
  if (file.size > MAX_PDF_BYTES) {
    showToast('Fail terlalu besar. Had percubaan ialah 150 MB.', 'error');
    return;
  }

  pickedFile = file;
  fileNameEl.textContent = file.name || 'fail.pdf';
  fileSizeEl.textContent = formatBytes(file.size);
  dropzone.hidden = true;
  filePicked.hidden = false;
  uploadSubmit.disabled = false;
  uploadHint.textContent = 'Sedia untuk dimuat naik ke perpustakaan.';

  if (!bookTitleInput.value.trim()) {
    bookTitleInput.value = (file.name || '')
      .replace(/\.pdf$/i, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 90);
  }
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
    const category = uploadForm.querySelector('input[name="category"]:checked')?.value || 'rasmi';
    const meta = {
      id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: 'upload',
      title,
      subject,
      category,
      fileName: pickedFile.name || 'fail.pdf',
      size: pickedFile.size,
      addedAt: Date.now(),
    };

    uploadSubmit.disabled = true;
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
  const params = new URLSearchParams(window.location.search);
  const bookId = params.get('buku');
  if (!bookId) return;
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
  initUpload();
  refreshLibrary();

  heroDemoBtn?.addEventListener('click', () => {
    const demo = state.library.find((book) => book.id === 'math-fractions')
      || state.library.find((book) => book.type === 'interactive');
    if (demo) openLibraryBook(demo);
  });

  await loadUploads();
  await openFromUrl();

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
