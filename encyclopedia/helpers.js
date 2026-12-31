/* =========================================================
   Ensiklopedia Mini — helper kandungan
   ========================================================= */

export const CATEGORY_STYLES = {
  Sains: ['#0369a1', '#22d3ee'],
  Matematik: ['#6d28d9', '#db2777'],
  Sejarah: ['#b45309', '#f59e0b'],
  Geografi: ['#0f766e', '#34d399'],
  Bahasa: ['#be185d', '#f472b6'],
  Teknologi: ['#4338ca', '#06b6d4'],
  Kesihatan: ['#065f46', '#10b981'],
  'Alam Sekitar': ['#3f6212', '#84cc16'],
};

const stripHtml = (html) =>
  String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function makeArticle({ id, title, category, icon, keywords = '', body, facts = [], callout = '' }) {
  const colors = CATEGORY_STYLES[category] || ['#4338ca', '#0ea5e9'];
  const plainFirst = stripHtml(body[0] || title);
  const summary = `${plainFirst.slice(0, 150).trim()}${plainFirst.length > 150 ? '…' : ''}`;

  const paragraphs = body.map((paragraph) => `<p>${paragraph}</p>`).join('');

  const factsHtml = facts.length
    ? `<div class="fact-grid">${facts
        .map(
          ([factIcon, factTitle, factText], index) =>
            `<div class="fact-card" style="--d:${(index * 0.06).toFixed(2)}s"><span class="fact-icon" aria-hidden="true">${factIcon}</span><h4>${factTitle}</h4><p>${factText}</p></div>`,
        )
        .join('')}</div>`
    : '';

  const calloutHtml = callout
    ? `<div class="callout"><span class="callout-icon" aria-hidden="true">💡</span><p>${callout}</p></div>`
    : '';

  return {
    id,
    title,
    category,
    icon,
    colors,
    keywords,
    summary,
    html: `
      <div class="reader-page">
        <div class="lesson ency-article">
          <p class="eyebrow">Ensiklopedia Mini · ${category}</p>
          <h3>${title}</h3>
          ${paragraphs}
          ${factsHtml}
          ${calloutHtml}
          <p class="ency-source">Ringkasan asal HIGHTECH EDUCATION · Edisi 1. Rujuk buku teks untuk butiran lanjut.</p>
        </div>
      </div>`,
  };
}
