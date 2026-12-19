// Website: hash routing between the overview (#beranda) and one subject page (#<subject id>).
const nav = document.getElementById('subject-nav');
const view = document.getElementById('view');
const content = document.getElementById('content');

nav.innerHTML = `<a href="#beranda">Beranda</a>` +
  SUBJECTS.map(s => `<a href="#${s.id}" title="${s.name}"><span class="nav-no">${s.no}</span>${s.name.length > 16 ? s.en : s.name}</a>`).join('');

function homeHTML() {
  return `
    <h2 class="view-title">Peta Cepat</h2>
    <p class="intro">Buku kisi-kisi ini disusun layaknya catatan saku di perpustakaan Hogwarts: fokus materi, lokasi kelas, teori dasar, teknik duel, daftar bahan, hingga aturan etika kelas. Pilih mata pelajaran untuk membaca rangkumannya dan berlatih dengan ${SUBJECTS[0].soal.length} soal.</p>
    ${petaHTML(true)}
    <ol class="subject-list">${SUBJECTS.map(s => `
      <li><a href="#${s.id}">
        <span class="numeral">${s.no}</span>
        <span><strong>${s.name}</strong><span>${s.fokus} · ${s.soal.length} soal</span></span>
      </a></li>`).join('')}
    </ol>`;
}

function subjectHTML(s, i) {
  const prev = SUBJECTS[i - 1], next = SUBJECTS[i + 1];
  return `
    <header class="subject-head">
      <span class="numeral">${s.no}</span>
      <h2 class="view-title">${s.name}${s.en ? ` <small>${s.en}</small>` : ''}</h2>
    </header>
    <dl class="facts">
      <div><dt>Fokus materi</dt><dd>${s.fokus}</dd></div>
      <div><dt>Lokasi kelas</dt><dd>${s.lokasi}</dd></div>
      <div><dt>Toko di Hogsmeade</dt><dd>${s.toko}</dd></div>
    </dl>

    <section aria-labelledby="h-rangkuman">
      <h3 class="block-title" id="h-rangkuman">Rangkuman Materi</h3>
      ${kisiHTML(s)}
    </section>

    <section aria-labelledby="h-soal">
      <div class="soal-bar">
        <h3 class="block-title" id="h-soal">Bank Soal <span>${s.soal.length} soal</span></h3>
        <button type="button" class="toggle" data-toggle aria-pressed="false">Buka semua jawaban</button>
      </div>
      <p class="hint">Coba jawab dulu dalam hati, lalu klik soal untuk melihat kunci jawabannya.</p>
      <ol class="soal">${s.soal.map(([q, a], k) => `
        <li><details>
          <summary><span class="n">${k + 1}</span><span class="q">${q}</span></summary>
          <p class="a"><b>Jawaban:</b> ${a}</p>
        </details></li>`).join('')}
      </ol>
    </section>

    <nav class="pager" aria-label="Mata pelajaran lain">
      ${prev ? `<a href="#${prev.id}" rel="prev"><span>Sebelumnya</span>${prev.no}. ${prev.name}</a>` : '<span></span>'}
      ${next ? `<a href="#${next.id}" rel="next"><span>Berikutnya</span>${next.no}. ${next.name}</a>` : `<a href="#beranda"><span>Selesai</span>Kembali ke Beranda</a>`}
    </nav>`;
}

function route(scroll) {
  const id = location.hash.slice(1);
  const i = SUBJECTS.findIndex(s => s.id === id);
  if (scroll && i < 0 && id && id !== 'beranda') return;   // other in-page anchors, e.g. the skip link
  const s = SUBJECTS[i];
  view.innerHTML = s ? subjectHTML(s, i) : homeHTML();
  reveal();
  const current = s ? `#${s.id}` : '#beranda';
  nav.querySelectorAll('a').forEach(a => {
    if (a.getAttribute('href') !== current) return a.removeAttribute('aria-current');
    a.setAttribute('aria-current', 'page');
    nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2 });   // keep active tab visible on phones
  });
  document.title = (s ? `${s.name} — ` : '') + 'Panduan Belajar Asrama Gryffindor';
  if (scroll) { content.scrollIntoView(); content.focus({ preventScroll: true }); }
}

view.addEventListener('click', e => {
  const btn = e.target.closest('[data-toggle]');
  if (!btn) return;
  const open = btn.getAttribute('aria-pressed') !== 'true';
  view.querySelectorAll('.soal details').forEach(d => { d.open = open; });
  btn.setAttribute('aria-pressed', String(open));
  btn.textContent = open ? 'Tutup semua jawaban' : 'Buka semua jawaban';
});

// --- Motion ---------------------------------------------------------------
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Components ease in when rendered or scrolled into view, a few at a time.
const revealer = new IntersectionObserver(entries => {
  entries.filter(e => e.isIntersecting).forEach((e, k) => {
    e.target.style.setProperty('--d', `${Math.min(k, 8) * 70}ms`);
    e.target.classList.add('in');
    revealer.unobserve(e.target);
  });
}, { rootMargin: '0px 0px -6% 0px' });

function reveal() {
  const els = [...view.querySelectorAll('.view-title, .subject-head, .intro, .facts > div, .block-title, .sub, .notes li, .table-wrap, .soal-bar, .hint, .soal li, .pager, .subject-list li')];
  els.filter(el => !els.some(o => o !== el && o.contains(el)))   // animate the outer block only, never nested twice
     .forEach(el => { el.setAttribute('data-reveal', ''); revealer.observe(el); });
}

// Switching subjects turns the page (View Transitions where supported, plain swap elsewhere).
addEventListener('hashchange', () => {
  if (document.startViewTransition && !calm.matches) document.startViewTransition(() => route(true)).ready.catch(() => {});   // skipped while the tab is hidden; the view still updates
  else route(true);
});
route(location.hash.length > 1 && location.hash !== '#content');

// The signature is written by the quill once the footer comes into view; click to write it again.
const signature = document.getElementById('signature');
const write = () => { signature.classList.remove('write'); void signature.offsetWidth; signature.classList.add('write'); };
const signatureWatch = new IntersectionObserver((entries, io) => {
  if (entries[0].isIntersecting) { write(); io.disconnect(); }
}, { threshold: .6 });   // started once the visitor has entered (see the preloader below)
signature.addEventListener('click', write);

// --- Music -----------------------------------------------------------------
const bgm = document.getElementById('bgm');
const music = document.getElementById('music');
const playBtn = document.getElementById('music-play');
const muteBtn = document.getElementById('music-mute');
const vol = document.getElementById('music-vol');
const level = () => vol.value / 100;

bgm.volume = level();
if (bgm.volume !== level()) vol.hidden = true;   // iOS: volume belongs to the hardware buttons and cannot be set by the page

let fade = 0;
function fadeTo(volume, done) {
  const from = bgm.volume, start = performance.now(), me = ++fade;
  const step = now => {
    if (me !== fade) return;   // a newer fade took over
    const k = Math.min(1, (now - start) / 1200);
    bgm.volume = from + (volume - from) * k;
    if (k < 1) requestAnimationFrame(step); else if (done) done();
  };
  requestAnimationFrame(step);
}

// Pause keeps the place in the tune; play resumes from there.
function setPlaying(on) {
  music.toggleAttribute('data-playing', on);
  playBtn.setAttribute('aria-label', on ? 'Jeda musik' : 'Putar musik');
  if (!on) return fadeTo(0, () => bgm.pause());
  if (bgm.paused) bgm.volume = 0;
  bgm.play().then(() => fadeTo(level())).catch(() => setPlaying(false));
}

function setMuted(on) {
  bgm.muted = on;
  music.toggleAttribute('data-muted', on);
  muteBtn.setAttribute('aria-pressed', String(on));
}

playBtn.addEventListener('click', () => setPlaying(!music.hasAttribute('data-playing')));
muteBtn.addEventListener('click', () => setMuted(!bgm.muted));
vol.addEventListener('input', () => {
  if (bgm.muted && level() > 0) setMuted(false);
  if (music.hasAttribute('data-playing')) { fade++; bgm.volume = level(); }   // while pausing, let the fade-out finish
});

// --- Preloader -------------------------------------------------------------
const preloader = document.getElementById('preloader');
const bar = document.getElementById('pre-bar');
const status = document.getElementById('pre-status');
const actions = document.getElementById('pre-actions');

const behind = document.querySelectorAll('body > :not(#preloader):not(script):not(audio)');
behind.forEach(el => { el.inert = true; });   // keyboard focus stays on the preloader until the visitor enters

const within = (promise, ms) => Promise.race([promise, new Promise(r => setTimeout(r, ms))]);   // never hang on a slow asset
const tasks = [
  document.fonts.ready,
  document.querySelector('.crest').decode().catch(() => {}),
  new Promise(r => bgm.readyState >= 3 ? r() : bgm.addEventListener('canplaythrough', r, { once: true })),
  new Promise(r => setTimeout(r, 1300)),   // let the ring be seen, even on a fast connection
];
let loaded = 0;
tasks.forEach(t => within(t, 6000).then(() => { bar.style.strokeDashoffset = 100 - (++loaded / tasks.length) * 100; }));

Promise.all(tasks.map(t => within(t, 6000))).then(() => {
  preloader.classList.add('ready');
  status.textContent = 'Gerbang terbuka. Selamat datang, Gryffindor!';
  actions.hidden = false;
  actions.querySelector('.pre-enter').focus();
});

actions.addEventListener('click', e => {
  const btn = e.target.closest('[data-enter]');
  if (!btn) return;
  if (btn.dataset.enter === 'music') setPlaying(true);
  music.hidden = false;
  behind.forEach(el => { el.inert = false; });
  preloader.classList.add('open');
  document.body.classList.add('entered');
  signatureWatch.observe(signature);
  setTimeout(() => preloader.remove(), calm.matches ? 0 : 1300);
});
