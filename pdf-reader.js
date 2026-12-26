/* =========================================================
   HIGHTECH EDUCATION — pembaca PDF beranimasi
   Menggunakan PDF.js (versi legacy) yang disalin secara tempatan
   dalam assets/vendor/pdfjs supaya tidak bergantung pada CDN.
   ========================================================= */
import * as pdfjsLib from './assets/vendor/pdfjs/pdf.min.mjs';

const VENDOR_BASE = new URL('./assets/vendor/pdfjs/', import.meta.url).href;

pdfjsLib.GlobalWorkerOptions.workerSrc = `${VENDOR_BASE}pdf.worker.min.mjs`;

const RESOURCE_PATHS = {
  cMapUrl: `${VENDOR_BASE}cmaps/`,
  cMapPacked: true,
  standardFontDataUrl: `${VENDOR_BASE}standard_fonts/`,
  wasmUrl: `${VENDOR_BASE}wasm/`,
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Cipta pembaca PDF di dalam `stage`.
 * @param {{ stage: HTMLElement, source: { url?: string, data?: ArrayBuffer }, onPageChange?: (page: number, total: number) => void }} options
 */
export async function createPdfViewer({ stage, source, onPageChange }) {
  const container = document.createElement('div');
  container.className = 'pdf-viewer';

  const wrap = document.createElement('div');
  wrap.className = 'pdf-canvas-wrap';

  const canvas = document.createElement('canvas');
  canvas.className = 'pdf-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Halaman buku PDF');
  wrap.appendChild(canvas);

  const loading = document.createElement('div');
  loading.className = 'pdf-loading';
  loading.innerHTML = '<span class="spinner" aria-hidden="true"></span><p>Menyediakan halaman PDF…</p>';

  container.appendChild(wrap);
  container.appendChild(loading);
  stage.replaceChildren(container);

  let pdfDoc = null;
  let loadingTask = null;
  let destroyed = false;
  let total = 0;
  let current = 0;
  let renderSeq = 0;
  let activeTask = null;

  const fitScale = (page) => {
    const padding = 28;
    const unscaled = page.getViewport({ scale: 1 });
    const availWidth = Math.max(160, stage.clientWidth - padding);
    const availHeight = Math.max(160, stage.clientHeight - padding);
    return Math.min(availWidth / unscaled.width, availHeight / unscaled.height);
  };

  async function renderPage(index, { animate = true } = {}) {
    if (destroyed || !pdfDoc) return;
    index = clamp(index, 0, total - 1);
    const seq = ++renderSeq;

    if (activeTask) {
      try {
        activeTask.cancel();
      } catch {
        /* abaikan */
      }
      activeTask = null;
    }

    const page = await pdfDoc.getPage(index + 1);
    if (destroyed || seq !== renderSeq) return;

    const cssViewport = page.getViewport({ scale: fitScale(page) });
    const outputScale = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.max(1, Math.floor(cssViewport.width * outputScale));
    canvas.height = Math.max(1, Math.floor(cssViewport.height * outputScale));
    canvas.style.width = `${cssViewport.width}px`;
    canvas.style.height = `${cssViewport.height}px`;

    const ctx = canvas.getContext('2d', { alpha: false });
    const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;

    activeTask = page.render({
      canvas,
      canvasContext: ctx,
      viewport: cssViewport,
      transform,
    });

    try {
      await activeTask.promise;
    } catch (error) {
      if (error?.name === 'RenderingCancelledException') return;
      throw error;
    }
    if (destroyed || seq !== renderSeq) return;

    activeTask = null;
    current = index;
    loading.hidden = true;
    onPageChange?.(current, total);

    if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.animate(
        [
          { opacity: 0, transform: 'translateX(26px) scale(.985)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 380, easing: 'cubic-bezier(.22,.8,.26,1)' },
      );
    }
  }

  loadingTask = pdfjsLib.getDocument({
    ...source,
    ...RESOURCE_PATHS,
  });
  pdfDoc = await loadingTask.promise;

  if (destroyed) {
    try {
      await pdfDoc.destroy();
    } catch {
      /* abaikan */
    }
    throw new Error('Pembaca PDF telah ditutup.');
  }

  total = pdfDoc.numPages;
  await renderPage(0, { animate: true });

  return {
    get total() {
      return total;
    },
    get page() {
      return current;
    },
    renderPage,
    resize() {
      if (destroyed || !pdfDoc) return Promise.resolve();
      return renderPage(current, { animate: false });
    },
    destroy() {
      destroyed = true;
      renderSeq += 1;
      try {
        activeTask?.cancel();
      } catch {
        /* abaikan */
      }
      try {
        pdfDoc?.destroy();
      } catch {
        /* abaikan */
      }
      try {
        loadingTask?.destroy();
      } catch {
        /* abaikan */
      }
      container.remove();
    },
  };
}
