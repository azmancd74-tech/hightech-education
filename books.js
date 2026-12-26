/* =========================================================
   HIGHTECH EDUCATION — kandungan buku demo
   ---------------------------------------------------------
   Setiap buku interaktif mempunyai:
     pages: [{ title, html, setup }]
   - html  : halaman (dibungkus <div class="reader-page">)
   - setup : fungsi pilihan untuk interaksi (langkah, kuiz, dsb.)
   Untuk menambah buku baharu, tambah objek baharu dalam BOOKS.
   ========================================================= */

/* ---------- 1. Contoh pengiraan langkah demi langkah ---------- */
function setupSteps(pageEl) {
  const steps = [...pageEl.querySelectorAll('.step')];
  const nextBtn = pageEl.querySelector('[data-action="next-step"]');
  const resetBtn = pageEl.querySelector('[data-action="reset-steps"]');
  const answer = pageEl.querySelector('.eq-answer');
  let shown = 0;

  const update = () => {
    nextBtn.textContent = shown >= steps.length ? 'Selesai ✓' : `Tunjuk langkah ${shown + 1}`;
    nextBtn.disabled = shown >= steps.length;
    resetBtn.hidden = shown === 0;
  };

  nextBtn.addEventListener('click', () => {
    if (shown >= steps.length) return;
    steps[shown].classList.add('show');
    shown += 1;
    if (shown === steps.length && answer) {
      answer.textContent = '3/4';
      answer.classList.remove('pop');
      void answer.offsetWidth;
      answer.classList.add('pop');
    }
    update();
  });

  resetBtn.addEventListener('click', () => {
    shown = 0;
    steps.forEach((step) => step.classList.remove('show'));
    if (answer) {
      answer.textContent = '?';
      answer.classList.remove('pop');
    }
    update();
  });

  update();
  return null;
}

/* ---------- 2. Kuiz pilihan jawapan ---------- */
function setupQuiz(pageEl) {
  const options = [...pageEl.querySelectorAll('.quiz-opt')];
  const feedback = pageEl.querySelector('.quiz-feedback');
  const title = feedback.querySelector('.quiz-feedback-title');
  const text = feedback.querySelector('.quiz-feedback-text');
  const retry = pageEl.querySelector('[data-action="retry-quiz"]');
  let answered = false;

  options.forEach((opt) => {
    opt.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const ok = opt.dataset.correct === 'true';
      options.forEach((o) => {
        o.disabled = true;
        if (o.dataset.correct === 'true') o.classList.add('correct');
      });
      if (!ok) opt.classList.add('wrong');
      title.textContent = ok ? 'Betul! 🎉' : 'Belum tepat';
      text.textContent = ok ? feedback.dataset.ok : feedback.dataset.no;
      feedback.hidden = false;
      feedback.classList.toggle('ok', ok);
      feedback.classList.toggle('no', !ok);
      retry.hidden = false;
    });
  });

  retry.addEventListener('click', () => {
    answered = false;
    options.forEach((o) => {
      o.disabled = false;
      o.classList.remove('correct', 'wrong');
    });
    feedback.hidden = true;
    retry.hidden = true;
  });

  return null;
}

/* ---------- 3. Kitaran air ---------- */
function setupWaterCycle(pageEl) {
  const scene = pageEl.querySelector('.water-scene');
  const buttons = [...pageEl.querySelectorAll('.stage-btn')];
  const markers = [...pageEl.querySelectorAll('.wc-marker')];
  const title = pageEl.querySelector('.scene-caption-title');
  const text = pageEl.querySelector('.scene-caption-text');
  const nextBtn = pageEl.querySelector('[data-action="next-stage"]');

  const stages = [
    {
      name: '1. Penyejatan',
      text: 'Matahari memanaskan air di laut, sungai dan tasik. Air bertukar menjadi wap air dan naik ke atmosfera.',
    },
    {
      name: '2. Kondensasi',
      text: 'Wap air yang naik menyejuk dan bertukar kembali menjadi titisan air kecil yang sangat halus, lalu membentuk awan.',
    },
    {
      name: '3. Kerpasan',
      text: 'Apabila titisan air di awan menjadi semakin berat, ia jatuh semula ke Bumi sebagai hujan (atau salji dan hail).',
    },
    {
      name: '4. Larian Air',
      text: 'Air hujan mengalir di permukaan tanah dan melalui sungai, kemudian kembali ke laut.',
    },
    {
      name: '5. Pengumpulan',
      text: 'Air berkumpul semula di laut, tasik, kolam dan sungai. Kitaran ini berulang tanpa henti.',
    },
  ];

  let current = 0;

  const render = () => {
    const stage = stages[current];
    scene.dataset.stage = String(current + 1);
    buttons.forEach((btn, i) => {
      const active = i === current;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    markers.forEach((marker) => {
      marker.classList.toggle('active', marker.dataset.stage === String(current + 1));
    });
    title.textContent = stage.name;
    text.textContent = stage.text;
  };

  buttons.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      current = i;
      render();
    });
  });

  nextBtn.addEventListener('click', () => {
    current = (current + 1) % stages.length;
    render();
  });

  render();
  return null;
}

/* ---------- 4. Sistem suria ---------- */
const PLANETS = {
  utarid: {
    name: 'Utarid',
    type: 'Planet berbatu',
    color: '#cbd5e1',
    fact: 'Planet paling hampir dengan Matahari. Tiada atmosfera tebal, jadi suhu permukaannya melampau — sangat panas pada waktu siang dan sangat sejuk pada waktu malam. Utarid mengorbit Matahari dalam masa kira-kira 88 hari Bumi.',
  },
  zuhrah: {
    name: 'Zuhrah',
    type: 'Planet berbatu',
    color: '#fcd34d',
    fact: 'Planet paling panas dalam Sistem Suria. Atmosferanya yang tebal memerangkap haba, dan tekanannya sangat tinggi. Zuhrah juga berputar pada arah yang bertentangan dengan kebanyakan planet lain.',
  },
  bumi: {
    name: 'Bumi',
    type: 'Planet berbatu',
    color: '#38bdf8',
    fact: 'Rumah kita! Bumi ialah satu-satunya planet yang diketahui mempunyai kehidupan dan air dalam bentuk cecair di permukaannya. Atmosferanya melindungi kita daripada sinaran berbahaya.',
  },
  marikh: {
    name: 'Marikh',
    type: 'Planet berbatu',
    color: '#f87171',
    fact: 'Dikenali sebagai Planet Merah kerana tanahnya kaya dengan besi oksida (karat). Marikh mempunyai gunung berapi terbesar dalam Sistem Suria, iaitu Olympus Mons.',
  },
  musytari: {
    name: 'Musytari',
    type: 'Gergasi gas',
    color: '#fdba74',
    fact: 'Planet terbesar dalam Sistem Suria — lebih daripada 1,300 Bumi boleh muat di dalamnya! Tompok Merah Besarnya ialah ribut gergasi yang telah wujud beratus-ratus tahun.',
  },
  zuhal: {
    name: 'Zuhal',
    type: 'Gergasi gas',
    color: '#fde68a',
    fact: 'Terkenal dengan gelangnya yang besar dan cantik, diperbuat daripada ketulan ais dan batuan. Zuhal sangat ringan — ketumpatannya lebih rendah daripada air.',
  },
  uranus: {
    name: 'Uranus',
    type: 'Gergasi ais',
    color: '#67e8f9',
    fact: 'Planet ais yang berputar "mengiring" seperti bola yang tergolek. Warna biru kehijauannya datang daripada gas metana dalam atmosferanya.',
  },
  neptun: {
    name: 'Neptun',
    type: 'Gergasi ais',
    color: '#60a5fa',
    fact: 'Planet paling jauh daripada Matahari. Neptun mempunyai angin paling kuat dalam Sistem Suria, dengan kelajuan melebihi 2,000 km/j.',
  },
};

function setupSolar(pageEl) {
  const system = pageEl.querySelector('.solar-system');
  const info = pageEl.querySelector('.planet-info');
  const dot = pageEl.querySelector('.planet-dot');
  const nameEl = pageEl.querySelector('.planet-name');
  const typeEl = pageEl.querySelector('.planet-type');
  const factEl = pageEl.querySelector('.planet-fact');
  const chips = [...pageEl.querySelectorAll('.planet-chip')];
  const pauseBtn = pageEl.querySelector('[data-action="toggle-orbit"]');
  const selectable = [...pageEl.querySelectorAll('[data-planet]')];

  const select = (id) => {
    const planet = PLANETS[id];
    if (!planet) return;
    dot.style.setProperty('--dot', planet.color);
    nameEl.textContent = planet.name;
    typeEl.textContent = planet.type;
    factEl.textContent = planet.fact;
    chips.forEach((chip) => {
      const active = chip.dataset.planet === id;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    info.classList.remove('swap');
    void info.offsetWidth;
    info.classList.add('swap');
  };

  selectable.forEach((el) => {
    el.addEventListener('click', () => select(el.dataset.planet));
  });

  pauseBtn.addEventListener('click', () => {
    const paused = system.classList.toggle('paused');
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.textContent = paused ? '▶ Main orbit' : '⏸ Jeda orbit';
  });

  return null;
}

/* =========================================================
   HALAMAN BUKU
   ========================================================= */

/* ---------- MATEMATIK: Pecahan ---------- */
const mathPages = [
  {
    title: 'Apa itu pecahan?',
    html: `
      <div class="reader-page">
        <div class="lesson">
          <p class="eyebrow">Bab 1 · Nombor &amp; Pecahan</p>
          <h3>Apa itu pecahan?</h3>
          <p>Pecahan mewakili <strong>sebahagian daripada satu keseluruhan</strong>. Bayangkan sebatang coklat yang dibahagikan kepada 4 bahagian yang sama besar. Jika kita ambil 1 bahagian, kita telah mengambil <span class="frac"><span>1</span><span>4</span></span> daripada coklat itu.</p>

          <div class="frac-demo">
            <div class="frac-bar" role="img" aria-label="Satu daripada empat bahagian berwarna">
              <span class="seg filled" style="--d:.15s"></span>
              <span class="seg" style="--d:.3s"></span>
              <span class="seg" style="--d:.45s"></span>
              <span class="seg" style="--d:.6s"></span>
            </div>
            <div class="frac-caption">
              <span class="frac-big"><span class="frac"><span>1</span><span>4</span></span></span>
              <div>
                <p class="frac-term"><strong>1</strong> = pengangka (bilangan bahagian yang diambil)</p>
                <p class="frac-term"><strong>4</strong> = penyebut (jumlah bahagian yang sama besar)</p>
              </div>
            </div>
          </div>

          <div class="callout">
            <span class="callout-icon" aria-hidden="true">💡</span>
            <p><strong>Ingat:</strong> Penyebut mesti sama sebelum kita boleh menambah atau menolak pecahan. Mari lihat caranya di halaman seterusnya.</p>
          </div>
        </div>
      </div>`,
  },
  {
    title: 'Contoh pengiraan',
    html: `
      <div class="reader-page">
        <div class="lesson">
          <p class="eyebrow">Contoh pengiraan</p>
          <h3>Jom tambah: <span class="frac"><span>1</span><span>2</span></span> + <span class="frac"><span>1</span><span>4</span></span></h3>
          <p>Ikut langkah satu demi satu. Klik butang di bawah untuk menyingkap setiap langkah.</p>

          <div class="equation-card">
            <div class="eq-row">
              <span class="frac"><span>1</span><span>2</span></span>
              <span class="eq-op">+</span>
              <span class="frac"><span>1</span><span>4</span></span>
              <span class="eq-op">=</span>
              <span class="eq-answer">?</span>
            </div>
          </div>

          <div class="steps">
            <div class="step">
              <span class="step-num">1</span>
              <div class="step-body">
                <h4>Samakan penyebut</h4>
                <p>Sebelum menambah, penyebut kedua-dua pecahan mesti sama. Tukarkan <strong>1/2</strong> kepada <strong>2/4</strong> — nilainya tetap sama.</p>
                <div class="bar-compare">
                  <div class="bar-item">
                    <div class="frac-bar small"><span class="seg filled"></span><span class="seg"></span></div>
                    <span class="bar-label">1/2</span>
                  </div>
                  <span class="bar-arrow" aria-hidden="true">→</span>
                  <div class="bar-item">
                    <div class="frac-bar small"><span class="seg filled"></span><span class="seg filled"></span><span class="seg"></span><span class="seg"></span></div>
                    <span class="bar-label">2/4</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="step">
              <span class="step-num">2</span>
              <div class="step-body">
                <h4>Tambah pengangka</h4>
                <p>Penyebut sudah sama, iaitu 4. Jadi kita tambah pengangka sahaja: <strong>2 + 1 = 3</strong>.</p>
                <div class="bar-compare">
                  <div class="bar-item">
                    <div class="frac-bar small"><span class="seg filled"></span><span class="seg filled"></span><span class="seg filled pink"></span><span class="seg"></span></div>
                    <span class="bar-label">2/4 + 1/4 = 3/4</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="step">
              <span class="step-num">3</span>
              <div class="step-body">
                <h4>Tulis jawapan akhir</h4>
                <p><strong>3/4</strong> sudah dalam bentuk termudah kerana 3 dan 4 tiada faktor sepunya selain 1.</p>
                <div class="result-badge">
                  <span class="frac"><span>3</span><span>4</span></span>
                  <span>Jawapan akhir — sudah dipermudahkan</span>
                </div>
              </div>
            </div>
          </div>

          <div class="lesson-actions">
            <button class="btn btn-primary" type="button" data-action="next-step">Tunjuk langkah 1</button>
            <button class="btn btn-ghost" type="button" data-action="reset-steps" hidden>Mula semula</button>
          </div>
        </div>
      </div>`,
    setup: setupSteps,
  },
  {
    title: 'Latihan pantas',
    html: `
      <div class="reader-page">
        <div class="lesson">
          <p class="eyebrow">Cuba sendiri</p>
          <h3>Latihan pantas</h3>
          <p>Pilih jawapan yang betul. Jangan risau jika tersalah — kita belajar daripada kesilapan.</p>

          <div class="quiz-question">
            <span class="frac"><span>2</span><span>5</span></span> + <span class="frac"><span>1</span><span>5</span></span> = ?
          </div>

          <div class="quiz-options">
            <button class="quiz-opt" type="button" data-correct="false" aria-label="3 per 10"><span class="frac"><span>3</span><span>10</span></span></button>
            <button class="quiz-opt" type="button" data-correct="true" aria-label="3 per 5"><span class="frac"><span>3</span><span>5</span></span></button>
            <button class="quiz-opt" type="button" data-correct="false" aria-label="2 per 6"><span class="frac"><span>2</span><span>6</span></span></button>
          </div>

          <div class="quiz-feedback" hidden
            data-ok="Tepat sekali! Penyebut kekal 5, jadi kita tambah pengangka sahaja: 2 + 1 = 3. Jawapannya 3/5."
            data-no="Hampir! Apabila penyebut sudah sama, jangan tambah penyebut. Kekalkan penyebut 5 dan tambah pengangka: 2 + 1 = 3, jadi jawapannya 3/5.">
            <strong class="quiz-feedback-title"></strong>
            <p class="quiz-feedback-text"></p>
          </div>

          <div class="lesson-actions">
            <button class="btn btn-ghost" type="button" data-action="retry-quiz" hidden>Cuba lagi</button>
          </div>
        </div>
      </div>`,
    setup: setupQuiz,
  },
];

/* ---------- SAINS: Kitaran Air ---------- */
const sciencePages = [
  {
    title: 'Kitaran air',
    html: `
      <div class="reader-page">
        <div class="lesson">
          <p class="eyebrow">Bab 4 · Kitaran Air</p>
          <h3>Perjalanan air yang tidak pernah berhenti</h3>
          <p>Air di Bumi tidak hilang — ia bergerak dalam satu kitaran berterusan. Klik setiap proses untuk melihat apa yang berlaku. Perhatikan bagaimana visual di bawah berubah mengikut proses yang dipilih.</p>

          <div class="water-scene" data-stage="1">
            <svg viewBox="0 0 800 440" role="img" aria-label="Diagram kitaran air: Matahari memanaskan laut, wap air naik membentuk awan, hujan turun dan air mengalir kembali ke laut.">
              <defs>
                <linearGradient id="wc-sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#7dd3fc"/>
                  <stop offset=".58" stop-color="#e0f2fe"/>
                  <stop offset="1" stop-color="#fef9c3"/>
                </linearGradient>
                <linearGradient id="wc-sea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#38bdf8"/>
                  <stop offset="1" stop-color="#0369a1"/>
                </linearGradient>
                <linearGradient id="wc-mountain" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#94a3b8"/>
                  <stop offset="1" stop-color="#64748b"/>
                </linearGradient>
                <linearGradient id="wc-mountain2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stop-color="#86efac"/>
                  <stop offset="1" stop-color="#4ade80"/>
                </linearGradient>
              </defs>

              <rect width="800" height="440" fill="url(#wc-sky)"/>

              <g class="wc-sun">
                <g class="wc-rays" fill="none" stroke="#fbbf24" stroke-width="5" stroke-linecap="round">
                  <line x1="120" y1="10" x2="120" y2="28"/>
                  <line x1="120" y1="156" x2="120" y2="174"/>
                  <line x1="38" y1="92" x2="56" y2="92"/>
                  <line x1="184" y1="92" x2="202" y2="92"/>
                  <line x1="62" y1="34" x2="75" y2="47"/>
                  <line x1="165" y1="137" x2="178" y2="150"/>
                  <line x1="178" y1="34" x2="165" y2="47"/>
                  <line x1="75" y1="137" x2="62" y2="150"/>
                </g>
                <circle cx="120" cy="92" r="42" fill="#fbbf24"/>
                <circle cx="120" cy="92" r="31" fill="#fde68a"/>
              </g>

              <polygon points="330,330 500,150 670,330" fill="url(#wc-mountain)" opacity=".78"/>
              <polygon points="452,204 500,150 548,204 520,190 508,210 494,192 478,212" fill="#fff" opacity=".9"/>

              <polygon points="480,335 640,205 800,335" fill="url(#wc-mountain2)"/>
              <polygon points="600,250 640,205 678,250 660,238 642,256 626,240" fill="#fff" opacity=".92"/>

              <g class="wc-sea-group">
                <rect x="0" y="318" width="800" height="122" fill="url(#wc-sea)"/>
                <path class="wc-wave wc-wave-1" d="M-100 332 Q-50 320 0 332 T100 332 T200 332 T300 332 T400 332 T500 332 T600 332 T700 332 T800 332 T900 332" fill="none" stroke="#e0f2fe" stroke-width="3" opacity=".8"/>
                <path class="wc-wave wc-wave-2" d="M-100 356 Q-50 344 0 356 T100 356 T200 356 T300 356 T400 356 T500 356 T600 356 T700 356 T800 356 T900 356" fill="none" stroke="#bae6fd" stroke-width="2" opacity=".5"/>
              </g>

              <path class="wc-river" d="M618 238 C570 268 540 286 505 306 C480 320 440 326 396 330" fill="none" stroke="#38bdf8" stroke-width="16" stroke-linecap="round" opacity=".95"/>
              <path class="wc-river-flow" d="M618 238 C570 268 540 286 505 306 C480 320 440 326 396 330" fill="none" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round" stroke-dasharray="10 18"/>

              <g class="wc-cloud">
                <ellipse cx="560" cy="116" rx="54" ry="34" fill="#fff"/>
                <ellipse cx="612" cy="92" rx="62" ry="42" fill="#fff"/>
                <ellipse cx="668" cy="114" rx="52" ry="34" fill="#fff"/>
                <rect x="548" y="106" width="128" height="46" rx="23" fill="#fff"/>
              </g>

              <g class="wc-rain" stroke="#60a5fa" stroke-width="5" stroke-linecap="round">
                <line x1="566" y1="156" x2="562" y2="184" style="--d:-0.2s"/>
                <line x1="596" y1="158" x2="592" y2="186" style="--d:-0.7s"/>
                <line x1="626" y1="156" x2="622" y2="184" style="--d:-1.1s"/>
                <line x1="656" y1="158" x2="652" y2="186" style="--d:-0.45s"/>
                <line x1="686" y1="156" x2="682" y2="184" style="--d:-0.9s"/>
              </g>

              <g class="wc-vapor" fill="#fff">
                <circle cx="255" cy="312" r="6" style="--d:0s"/>
                <circle cx="295" cy="322" r="5" style="--d:-1.1s"/>
                <circle cx="335" cy="310" r="7" style="--d:-2.2s"/>
                <circle cx="375" cy="322" r="5" style="--d:-3.3s"/>
                <circle cx="415" cy="312" r="6" style="--d:-4.4s"/>
              </g>

              <g class="wc-markers">
                <g class="wc-marker" data-stage="1"><circle cx="300" cy="246" r="16"/><text x="300" y="247">1</text></g>
                <g class="wc-marker" data-stage="2"><circle cx="716" cy="68" r="16"/><text x="716" y="69">2</text></g>
                <g class="wc-marker" data-stage="3"><circle cx="714" cy="248" r="16"/><text x="714" y="249">3</text></g>
                <g class="wc-marker" data-stage="4"><circle cx="474" cy="258" r="16"/><text x="474" y="259">4</text></g>
                <g class="wc-marker" data-stage="5"><circle cx="140" cy="388" r="16"/><text x="140" y="389">5</text></g>
              </g>
            </svg>
          </div>

          <div class="stage-tabs" role="group" aria-label="Proses kitaran air">
            <button class="stage-btn is-active" type="button" data-stage="1" aria-pressed="true"><span>1</span>Penyejatan</button>
            <button class="stage-btn" type="button" data-stage="2" aria-pressed="false"><span>2</span>Kondensasi</button>
            <button class="stage-btn" type="button" data-stage="3" aria-pressed="false"><span>3</span>Kerpasan</button>
            <button class="stage-btn" type="button" data-stage="4" aria-pressed="false"><span>4</span>Larian Air</button>
            <button class="stage-btn" type="button" data-stage="5" aria-pressed="false"><span>5</span>Pengumpulan</button>
          </div>

          <div class="scene-caption" aria-live="polite">
            <div>
              <strong class="scene-caption-title">1. Penyejatan</strong>
              <p class="scene-caption-text">Matahari memanaskan air di laut, sungai dan tasik. Air bertukar menjadi wap air dan naik ke atmosfera.</p>
            </div>
            <button class="btn btn-soft btn-sm" type="button" data-action="next-stage">Proses seterusnya →</button>
          </div>

          <div class="callout">
            <span class="callout-icon" aria-hidden="true">🌍</span>
            <p><strong>Ingat:</strong> Kitaran air ialah kitaran semula jadi. Air yang kita minum hari ini mungkin pernah menjadi awan atau hujan beribu-ribu tahun dahulu!</p>
          </div>
        </div>
      </div>`,
    setup: setupWaterCycle,
  },
  {
    title: 'Kenapa penting?',
    html: `
      <div class="reader-page">
        <div class="lesson">
          <p class="eyebrow">Kaitkan dengan kehidupan</p>
          <h3>Kenapa kitaran air penting?</h3>
          <p>Kitaran air memastikan air bersih sentiasa beredar di Bumi. Tanpanya, sungai dan tasik akan kering dan kehidupan akan terjejas.</p>

          <div class="fact-grid">
            <div class="fact-card" style="--d:.05s">
              <span class="fact-icon" aria-hidden="true">💧</span>
              <h4>Air minuman</h4>
              <p>Kitaran air membersihkan dan mengedar air tawar yang kita perlukan setiap hari.</p>
            </div>
            <div class="fact-card" style="--d:.15s">
              <span class="fact-icon" aria-hidden="true">🌱</span>
              <h4>Pertanian</h4>
              <p>Hujan yang mencukupi memastikan tanaman, ternakan dan bekalan makanan terjamin.</p>
            </div>
            <div class="fact-card" style="--d:.25s">
              <span class="fact-icon" aria-hidden="true">☁️</span>
              <h4>Cuaca &amp; iklim</h4>
              <p>Pergerakan wap air membentuk awan, hujan dan corak cuaca harian.</p>
            </div>
            <div class="fact-card" style="--d:.35s">
              <span class="fact-icon" aria-hidden="true">⚡</span>
              <h4>Tenaga</h4>
              <p>Aliran air di empangan dan sungai menghasilkan tenaga hidroelektrik.</p>
            </div>
          </div>

          <div class="callout">
            <span class="callout-icon" aria-hidden="true">🤔</span>
            <p><strong>Fikirkan:</strong> Selepas hujan, ke mana perginya air di jalan raya? Adakah ia mengalir ke sungai, meresap ke dalam tanah, atau mengalir terus ke longkang? Cuba perhatikan di kawasan rumah kamu.</p>
          </div>
        </div>
      </div>`,
  },
];

/* ---------- BUKU TAMBAHAN: Sistem Suria ---------- */
const solarPages = [
  {
    title: 'Jelajah Sistem Suria',
    html: `
      <div class="reader-page">
        <div class="lesson">
          <p class="eyebrow">Buku Tambahan · Sains</p>
          <h3>Jelajah Sistem Suria</h3>
          <p>Lapan planet mengorbit Matahari. <strong>Klik planet</strong> atau nama planet untuk mengetahui fakta menarik. Tekan <strong>Jeda orbit</strong> untuk menghentikan pergerakan planet.</p>

          <div class="solar-system" role="img" aria-label="Animasi lapan planet mengorbit Matahari">
            <div class="ss-stars"></div>
            <div class="ss-sun"></div>

            <div class="ss-orbit" style="--size:24%;--dur:8s;--phase:0.08">
              <div class="ss-spin"><button class="ss-planet" type="button" data-planet="utarid" aria-label="Utarid" title="Utarid" style="--psize:9px;--pc:#cbd5e1"></button></div>
            </div>
            <div class="ss-orbit" style="--size:31%;--dur:11s;--phase:0.3">
              <div class="ss-spin"><button class="ss-planet" type="button" data-planet="zuhrah" aria-label="Zuhrah" title="Zuhrah" style="--psize:11px;--pc:#fcd34d"></button></div>
            </div>
            <div class="ss-orbit" style="--size:38%;--dur:15s;--phase:0.56">
              <div class="ss-spin"><button class="ss-planet" type="button" data-planet="bumi" aria-label="Bumi" title="Bumi" style="--psize:12px;--pc:#38bdf8"></button></div>
            </div>
            <div class="ss-orbit" style="--size:45%;--dur:19s;--phase:0.8">
              <div class="ss-spin"><button class="ss-planet" type="button" data-planet="marikh" aria-label="Marikh" title="Marikh" style="--psize:10px;--pc:#f87171"></button></div>
            </div>
            <div class="ss-orbit" style="--size:56%;--dur:27s;--phase:0.2">
              <div class="ss-spin"><button class="ss-planet" type="button" data-planet="musytari" aria-label="Musytari" title="Musytari" style="--psize:19px;--pc:#fdba74"></button></div>
            </div>
            <div class="ss-orbit" style="--size:67%;--dur:34s;--phase:0.46">
              <div class="ss-spin"><button class="ss-planet" type="button" data-planet="zuhal" aria-label="Zuhal" title="Zuhal" style="--psize:17px;--pc:#fde68a"></button></div>
            </div>
            <div class="ss-orbit" style="--size:78%;--dur:41s;--phase:0.72">
              <div class="ss-spin"><button class="ss-planet" type="button" data-planet="uranus" aria-label="Uranus" title="Uranus" style="--psize:14px;--pc:#67e8f9"></button></div>
            </div>
            <div class="ss-orbit" style="--size:89%;--dur:48s;--phase:0.96">
              <div class="ss-spin"><button class="ss-planet" type="button" data-planet="neptun" aria-label="Neptun" title="Neptun" style="--psize:14px;--pc:#60a5fa"></button></div>
            </div>
          </div>

          <div class="solar-controls">
            <small>Klik planet atau nama planet di bawah untuk maklumat lanjut.</small>
            <button class="btn btn-ghost btn-sm" type="button" data-action="toggle-orbit" aria-pressed="false">⏸ Jeda orbit</button>
          </div>

          <div class="planet-info">
            <span class="planet-dot" style="--dot:#38bdf8" aria-hidden="true"></span>
            <div>
              <h4 class="planet-name">Bumi</h4>
              <span class="planet-type">Planet berbatu</span>
              <p class="planet-fact">Rumah kita! Bumi ialah satu-satunya planet yang diketahui mempunyai kehidupan dan air dalam bentuk cecair di permukaannya. Atmosferanya melindungi kita daripada sinaran berbahaya.</p>
            </div>
          </div>

          <div class="planet-chips" role="group" aria-label="Pilih planet">
            <button class="planet-chip" type="button" data-planet="utarid" aria-pressed="false">Utarid</button>
            <button class="planet-chip" type="button" data-planet="zuhrah" aria-pressed="false">Zuhrah</button>
            <button class="planet-chip is-active" type="button" data-planet="bumi" aria-pressed="true">Bumi</button>
            <button class="planet-chip" type="button" data-planet="marikh" aria-pressed="false">Marikh</button>
            <button class="planet-chip" type="button" data-planet="musytari" aria-pressed="false">Musytari</button>
            <button class="planet-chip" type="button" data-planet="zuhal" aria-pressed="false">Zuhal</button>
            <button class="planet-chip" type="button" data-planet="uranus" aria-pressed="false">Uranus</button>
            <button class="planet-chip" type="button" data-planet="neptun" aria-pressed="false">Neptun</button>
          </div>
        </div>
      </div>`,
    setup: setupSolar,
  },
  {
    title: 'Kuiz pantas',
    html: `
      <div class="reader-page">
        <div class="lesson">
          <p class="eyebrow">Uji pemahaman</p>
          <h3>Kuiz pantas: Sistem Suria</h3>
          <p>Planet manakah yang paling hampir dengan Matahari?</p>

          <div class="quiz-options" style="margin-top:1.4em">
            <button class="quiz-opt" type="button" data-correct="false" aria-label="Zuhrah">Zuhrah</button>
            <button class="quiz-opt" type="button" data-correct="true" aria-label="Utarid">Utarid</button>
            <button class="quiz-opt" type="button" data-correct="false" aria-label="Bumi">Bumi</button>
          </div>

          <div class="quiz-feedback" hidden
            data-ok="Betul! Utarid ialah planet pertama daripada Matahari. Ia mengorbit Matahari dalam masa kira-kira 88 hari Bumi."
            data-no="Belum tepat. Planet pertama selepas Matahari ialah Utarid — paling kecil dan paling pantas mengorbit.">
            <strong class="quiz-feedback-title"></strong>
            <p class="quiz-feedback-text"></p>
          </div>

          <div class="lesson-actions">
            <button class="btn btn-ghost" type="button" data-action="retry-quiz" hidden>Cuba lagi</button>
          </div>
        </div>
      </div>`,
    setup: setupQuiz,
  },
];

/* =========================================================
   SENARAI BUKU
   ========================================================= */
export const BOOKS = [
  {
    id: 'math-fractions',
    title: 'Pecahan: Tambah & Tolak',
    subject: 'Matematik',
    level: 'Tingkatan 1',
    category: 'rasmi',
    categoryBase: 'rasmi',
    badge: 'Buku Teks Rasmi',
    type: 'interactive',
    desc: 'Belajar menambah pecahan langkah demi langkah dengan bar interaktif dan kuiz pantas.',
    pagesLabel: '3 halaman',
    cover: ['#6d28d9', '#db2777'],
    glyph: '½',
    pages: mathPages,
  },
  {
    id: 'sains-kitaran-air',
    title: 'Kitaran Air',
    subject: 'Sains',
    level: 'Tingkatan 1',
    category: 'rasmi',
    categoryBase: 'rasmi',
    badge: 'Buku Teks Rasmi',
    type: 'interactive',
    desc: 'Terokai perjalanan air melalui diagram beranimasi dan fahami setiap proses dengan jelas.',
    pagesLabel: '2 halaman',
    cover: ['#0369a1', '#06b6d4'],
    glyph: '💧',
    pages: sciencePages,
  },
  {
    id: 'sains-sistem-suria',
    title: 'Sistem Suria: Jelajah Planet',
    subject: 'Sains',
    level: 'Buku Tambahan',
    category: 'tambahan',
    categoryBase: 'tambahan',
    badge: 'Buku Tambahan',
    type: 'interactive',
    desc: 'Lihat planet mengorbit Matahari, klik setiap planet dan uji pemahaman dengan kuiz pantas.',
    pagesLabel: '2 halaman',
    cover: ['#1e1b4b', '#7c3aed'],
    glyph: '🪐',
    pages: solarPages,
  },
  {
    id: 'pdf-pecahan',
    title: 'Modul Pecahan — Buku Digital (PDF)',
    subject: 'Matematik',
    level: 'Modul Tambahan',
    category: 'tambahan',
    categoryBase: 'tambahan',
    badge: 'Buku Tambahan',
    type: 'pdf',
    desc: 'Contoh buku PDF yang dibuka dalam pembaca beranimasi — halaman bertukar dengan peralihan yang licin.',
    pagesLabel: 'PDF · 4 halaman',
    cover: ['#b45309', '#f59e0b'],
    glyph: '📄',
    source: { url: 'assets/pdf/modul-pecahan.pdf' },
  },
];
