/* =========================================================
   HIGHTECH EDUCATION — pembaca buku (interaktif + PDF)
   ========================================================= */
import { createPdfViewer } from './pdf-reader.js';

const $ = (id) => document.getElementById(id);

const els = {};
const hooks = { onChange: null, onClose: null };
let initialized = false;

const state = {
  book: null,
  mode: null,
  pageIndex: 0,
  total: 0,
  cleanup: null,
  pdf: null,
  pdfObjectUrl: null,
  fontPx: 17,
  returnFocus: null,
  hideTimer: null,
  resizeTimer: null,
  open: false,
  token: 0,
};

const CATEGORY_LABELS = {
  rasmi: 'Buku Teks Rasmi',
  tambahan: 'Buku Tambahan',
  upload: 'Muat Naik Saya',
};

const escapeAttr = (value = '') =>
  String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function emitChange() {
  if (!state.book) return;
  hooks.onChange?.(state.book.id, state.pageIndex, state.book);
}

function runCleanup() {
  if (state.cleanup) {
    try {
      state.cleanup();
    } catch {
      /* abaikan */
    }
    state.cleanup = null;
  }
}

function cleanupCurrent() {
  runCleanup();
  if (state.pdf) {
    try {
      state.pdf.destroy();
    } catch {
      /* abaikan */
    }
    state.pdf = null;
  }
  if (state.pdfObjectUrl) {
    try {
      URL.revokeObjectURL(state.pdfObjectUrl);
    } catch {
      /* abaikan */
    }
    state.pdfObjectUrl = null;
  }
}

function updateChrome() {
  const total = state.total || 0;
  const index = state.pageIndex || 0;
  const interactive = state.mode === 'interactive';

  els.progress.style.width = total ? `${((index + 1) / total) * 100}%` : '0%';
  els.pageInfo.textContent = total ? `Halaman ${index + 1} daripada ${total}` : '';
  els.prev.disabled = !total || index <= 0;
  els.next.disabled = !total || index >= total - 1;

  const showDots = interactive && total > 0 && total <= 20;
  if (showDots) {
    els.dots.innerHTML = Array.from({ length: total }, (_, i) => {
      const active = i === index;
      return `<button class="reader-dot${active ? ' is-active' : ''}" type="button" data-page="${i}" aria-label="Halaman ${i + 1}"${active ? ' aria-current="page"' : ''}></button>`;
    }).join('');
  } else {
    els.dots.innerHTML = '';
  }
  els.dots.hidden = !showDots;

  els.fontDown.hidden = !interactive;
  els.fontUp.hidden = !interactive;
  els.stage.style.fontSize = interactive ? `${state.fontPx}px` : '';
}

function showInteractivePage(index) {
  if (!state.book || state.mode !== 'interactive') return;
  const pages = state.book.pages;
  if (!Array.isArray(pages) || pages.length === 0) return;

  index = Math.min(Math.max(Number(index) || 0, 0), pages.length - 1);
  runCleanup();
  state.pageIndex = index;

  els.stage.innerHTML = pages[index].html;
  try {
    const cleanup = pages[index].setup?.(els.stage, { index });
    if (typeof cleanup === 'function') state.cleanup = cleanup;
  } catch (error) {
    console.warn('Persediaan halaman gagal:', error);
  }

  els.stage.scrollTop = 0;
  updateChrome();
  emitChange();
}

function showPdfError(fallbackUrl) {
  state.total = 0;
  state.pageIndex = 0;
  const url = fallbackUrl ? escapeAttr(fallbackUrl) : '';
  els.stage.innerHTML = `
    <div class="pdf-error">
      <div class="pdf-error-icon" aria-hidden="true">📄</div>
      <h3>PDF tidak dapat dipaparkan</h3>
      <p>Fail ini mungkin rosak, dilindungi kata laluan, atau terlalu besar untuk pelayar ini. Cuba buka fail dalam tab baharu.</p>
      ${url ? `<a class="btn btn-primary" href="${url}" target="_blank" rel="noopener">Buka PDF dalam tab baharu</a>` : ''}
    </div>`;
  updateChrome();
}

async function loadPdf(book, startPage, token) {
  els.stage.innerHTML = '<div class="reader-loading"><span class="spinner" aria-hidden="true"></span><p>Membuka buku PDF…</p></div>';
  updateChrome();

  let fallbackUrl = '';

  try {
    let source;
    if (book.source?.blob) {
      const url = URL.createObjectURL(book.source.blob);
      state.pdfObjectUrl = url;
      fallbackUrl = url;
      const data = await book.source.blob.arrayBuffer();
      if (!state.open || state.token !== token) return;
      source = { data };
    } else if (book.source?.url) {
      source = { url: book.source.url };
      fallbackUrl = book.source.url;
    } else {
      throw new Error('Sumber PDF tidak ditemui.');
    }

    const viewer = await createPdfViewer({
      stage: els.stage,
      source,
      onPageChange: (pageIndex, total) => {
        if (!state.open || state.token !== token) return;
        state.pageIndex = pageIndex;
        state.total = total;
        updateChrome();
        emitChange();
      },
    });

    if (!state.open || state.token !== token) {
      viewer.destroy();
      return;
    }

    state.pdf = viewer;
    state.total = viewer.total;
    state.pageIndex = viewer.page;

    const target = Math.min(Math.max(Number(startPage) || 0, 0), viewer.total - 1);
    if (target > 0) {
      await viewer.renderPage(target, { animate: false });
      if (!state.open || state.token !== token) return;
      state.pageIndex = target;
    }

    els.stage.scrollTop = 0;
    updateChrome();
    emitChange();
  } catch (error) {
    if (state.token !== token) return;
    console.error('Gagal membuka PDF:', error);
    state.pdf?.destroy?.();
    state.pdf = null;
    showPdfError(fallbackUrl);
  }
}

async function goToPage(index) {
  if (!state.book) return;
  const max = Math.max(0, state.total - 1);
  index = Math.min(Math.max(Number(index) || 0, 0), max);
  if (index === state.pageIndex) return;

  if (state.mode === 'interactive') {
    showInteractivePage(index);
    return;
  }

  if (!state.pdf) return;
  try {
    await state.pdf.renderPage(index);
    if (state.pageIndex !== index) {
      state.pageIndex = index;
      updateChrome();
      emitChange();
    }
  } catch (error) {
    console.error('Gagal menukar halaman PDF:', error);
  }
}

async function navigate(delta) {
  if (!state.book) return;
  await goToPage(state.pageIndex + delta);
}

function setFont(next) {
  if (state.mode !== 'interactive') return;
  state.fontPx = Math.min(23, Math.max(14, next));
  els.stage.style.fontSize = `${state.fontPx}px`;
}

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen?.().catch(() => {});
    return;
  }
  els.shell?.requestFullscreen?.().catch(() => {});
}

function updateFullscreenButton() {
  const active = document.fullscreenElement === els.shell;
  els.fullscreen?.setAttribute('aria-label', active ? 'Keluar skrin penuh' : 'Skrin penuh');
  if (els.fullscreen) els.fullscreen.title = active ? 'Keluar skrin penuh' : 'Skrin penuh';
}

function trapFocus(event) {
  const focusables = [...els.root.querySelectorAll('button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter((el) => el.offsetParent !== null);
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

/**
 * Mulakan pembaca dan pasang semua pengendali peristiwa.
 * @param {{ onChange?: (bookId: string, page: number) => void, onClose?: () => void }} options
 */
export function initReader(options = {}) {
  hooks.onChange = options.onChange ?? null;
  hooks.onClose = options.onClose ?? null;
  if (initialized) return;
  initialized = true;

  Object.assign(els, {
    root: $('reader'),
    shell: $('readerShell'),
    stage: $('readerStage'),
    badge: $('readerBadge'),
    title: $('readerTitle'),
    close: $('readerClose'),
    prev: $('readerPrev'),
    next: $('readerNext'),
    fontDown: $('readerFontDown'),
    fontUp: $('readerFontUp'),
    fullscreen: $('readerFullscreen'),
    progress: $('readerProgressBar'),
    pageInfo: $('readerPageInfo'),
    dots: $('readerDots'),
  });

  els.close.addEventListener('click', closeReader);
  els.prev.addEventListener('click', () => navigate(-1));
  els.next.addEventListener('click', () => navigate(1));
  els.fontDown.addEventListener('click', () => setFont(state.fontPx - 1));
  els.fontUp.addEventListener('click', () => setFont(state.fontPx + 1));
  els.fullscreen.addEventListener('click', toggleFullscreen);

  els.dots.addEventListener('click', (event) => {
    const dot = event.target.closest('[data-page]');
    if (dot) goToPage(Number(dot.dataset.page));
  });

  // Klik pada latar gelap menutup pembaca
  els.root.addEventListener('mousedown', (event) => {
    if (event.target === els.root) closeReader();
  });

  document.addEventListener('keydown', (event) => {
    if (!state.open) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeReader();
      return;
    }
    if (event.key === 'Tab') {
      trapFocus(event);
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      navigate(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      navigate(-1);
    }
  });

  // Leret (swipe) pada peranti sentuh
  let touchStart = null;
  els.stage.addEventListener(
    'touchstart',
    (event) => {
      if (!state.open || event.touches.length !== 1) return;
      touchStart = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
        time: Date.now(),
      };
    },
    { passive: true },
  );
  els.stage.addEventListener(
    'touchend',
    (event) => {
      if (!touchStart || !event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - touchStart.x;
      const dy = event.changedTouches[0].clientY - touchStart.y;
      const elapsed = Date.now() - touchStart.time;
      touchStart = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && elapsed < 900) {
        navigate(dx < 0 ? 1 : -1);
      }
    },
    { passive: true },
  );

  document.addEventListener('fullscreenchange', updateFullscreenButton);

  window.addEventListener('resize', () => {
    if (!state.open || !state.pdf) return;
    clearTimeout(state.resizeTimer);
    state.resizeTimer = setTimeout(() => {
      state.pdf?.resize().catch((error) => console.warn('Saiz semula PDF gagal:', error));
    }, 160);
  });
}

/**
 * Buka buku dalam pembaca.
 * @param {object} book
 * @param {{ page?: number }} options page ialah indeks bermula 0
 */
export async function openBook(book, { page = 0 } = {}) {
  if (!initialized) initReader();
  if (!book) return;

  if (state.hideTimer) {
    clearTimeout(state.hideTimer);
    state.hideTimer = null;
  }
  cleanupCurrent();

  const token = ++state.token;
  state.book = book;
  state.mode = book.type === 'interactive' ? 'interactive' : 'pdf';
  state.pageIndex = 0;
  state.total = book.type === 'interactive' && Array.isArray(book.pages) ? book.pages.length : 0;
  state.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  state.open = true;

  els.root.hidden = false;
  els.badge.textContent = book.badge || CATEGORY_LABELS[book.category] || '';
  els.title.textContent = book.title || 'Buku';
  els.stage.classList.toggle('is-pdf', state.mode === 'pdf');
  els.stage.innerHTML = '';
  els.dots.innerHTML = '';
  els.stage.scrollTop = 0;
  els.stage.style.fontSize = state.mode === 'interactive' ? `${state.fontPx}px` : '';
  els.progress.style.width = '0%';
  els.pageInfo.textContent = '';
  els.root.classList.add('open');
  document.body.classList.add('reader-open');

  if (state.mode === 'interactive') {
    showInteractivePage(page);
  } else {
    await loadPdf(book, page, token);
  }

  if (state.open && document.activeElement !== els.close) {
    try {
      els.close.focus({ preventScroll: true });
    } catch {
      /* abaikan */
    }
  }
}

/** Tutup pembaca. */
export function closeReader() {
  if (!state.open) return;
  state.open = false;
  state.token += 1;
  cleanupCurrent();

  els.root.classList.remove('open');
  document.body.classList.remove('reader-open');
  if (document.fullscreenElement === els.shell) {
    document.exitFullscreen?.().catch(() => {});
  }

  const previous = state.book;
  state.book = null;
  state.pdf = null;
  state.mode = null;
  state.total = 0;
  state.pageIndex = 0;

  state.hideTimer = setTimeout(() => {
    if (!state.open) els.root.hidden = true;
  }, 260);

  hooks.onClose?.(previous);
  if (state.returnFocus && document.contains(state.returnFocus)) {
    try {
      state.returnFocus.focus({ preventScroll: true });
    } catch {
      /* abaikan */
    }
  }
  state.returnFocus = null;
}

export function isReaderOpen() {
  return state.open;
}
