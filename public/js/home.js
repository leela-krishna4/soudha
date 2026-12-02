const CONFIG = {
  start: new Date('2026-12-22T09:00:00+05:30'),
  end: new Date('2026-12-23T18:00:00+05:30'),
  deadline: new Date('2026-12-20T23:59:00+05:30')
};
const D = window.SOUDHA;
const EVENTS = D.events.map(e => ({ id: e.id, name: e.name, type: e.cat === 'technical' ? 'Technical' : 'Non-Technical', icon: e.icon, team: e.team, desc: e.desc }));
const WORKSHOPS = D.workshops;

const GALLERY = [
  { c: 'row-span-2', i: 'fa-bridge' }, { c: '', i: 'fa-trophy' }, { c: 'col-span-2', i: 'fa-users' }, { c: '', i: 'fa-helmet-safety' },
  { c: 'row-span-2', i: 'fa-building' }, { c: '', i: 'fa-drafting-compass' }, { c: '', i: 'fa-camera' }, { c: 'col-span-2', i: 'fa-microphone' }
];


const FAQS = [
  { q: 'What is the registration fee?', a: 'The basic registration fee is ₹100, plus the entry fee of each event you pick (shown on its page). Accommodation (₹200) and food (₹250 for one day, ₹450 for two days) are optional extras.' },
  { q: 'How do I become a Campus Ambassador?', a: 'Contact Sisirsh on +91 7702 721 192 (WhatsApp or call) and he will tell you how to join.' },
  { q: 'Who can participate?', a: 'Students from engineering colleges anywhere can take part. Team and individual events are both open.' },
  { q: 'Is spot registration available?', a: 'Yes. Spot registrations are accepted at the venue, subject to slot availability.' },
  { q: 'Is accommodation provided?', a: 'Yes. Accommodation and food can be booked along with your basic registration. Slots are limited. For help contact Sisirsh on +91 7702 721 192.' },
  { q: 'Will participants get certificates?', a: 'All participants receive certificates, and winners receive prizes.' },
  { q: 'I am travelling from abroad. Who do I contact?', a: 'Write to soudha2K27@gmail.com with your name, institution and travel dates and the team will guide you.' },
  { q: 'Where is the venue?', a: 'The fest takes place at the JNTUK Campus, Kakinada, Andhra Pradesh, India.' }
];

const CONTACTS = D.contacts;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const root = document.documentElement;
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fineBox = matchMedia('(pointer: fine)').matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

gsap.registerPlugin(ScrollTrigger);
history.scrollRestoration = 'manual';
scrollTo(0, 0);

const SD = { bg: true, cursor: true, smooth: true, auto: true, reduce: false, size: 100 };
let S = Object.assign({}, SD);
try { Object.assign(S, JSON.parse(store.get('soudhaSet') || '{}')); } catch (e) {}
const saveS = () => store.set('soudhaSet', JSON.stringify(S));
reduced = reduced || S.reduce;

let lenis = null, booted = false;
function setSmooth(on) {
  if (on && !lenis && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: .09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    if (!booted) lenis.stop();
  } else if (!on && lenis) {
    lenis.destroy(); lenis = null; document.body.style.overflow = '';
  }
}
gsap.ticker.add(t => { if (lenis) lenis.raf(t * 1000); });
gsap.ticker.lagSmoothing(0);
const lockScroll = on => { if (lenis) on ? lenis.stop() : lenis.start(); document.body.style.overflow = on ? 'hidden' : ''; };

let C = { accent: '#ffb703', accent2: '#fb5607', ink: '#f4f1ea', bg: '#0e1013', bg2: '#161a20', muted: '#a9a79f' };
function readColors() {
  const cs = getComputedStyle(root);
  const g = n => cs.getPropertyValue(n).trim();
  C = { accent: g('--accent'), accent2: g('--accent2'), ink: g('--ink'), bg: g('--bg'), bg2: g('--bg2'), muted: g('--muted') };
  document.dispatchEvent(new Event('themechange'));
}
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgbHex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const mixHex = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A.map((v, i) => v * (1 - t) + B[i] * t)); };

function setTheme(name) {
  ['--accent', '--accent2', '--line', '--grid', '--onaccent'].forEach(p => root.style.removeProperty(p));
  root.setAttribute('data-theme', name);
  store.set('soudhaTheme', name); store.del('soudhaAccent');
  readColors();
}
function setAccent(hex) {
  const [r, g, b] = hexRgb(hex);
  const lum = (.299 * r + .587 * g + .114 * b) / 255;
  root.style.setProperty('--accent', hex);
  root.style.setProperty('--accent2', mixHex(hex, '#ff4d00', .45));
  root.style.setProperty('--line', `rgba(${r},${g},${b},.26)`);
  root.style.setProperty('--grid', `rgba(${r},${g},${b},.08)`);
  root.style.setProperty('--onaccent', lum > .55 ? '#111111' : '#ffffff');
  store.set('soudhaAccent', hex);
  readColors();
}
$('#theme-btn').addEventListener('click', () => $('#theme-panel').classList.toggle('hidden'));
document.addEventListener('click', e => { if (!e.target.closest('#theme-panel, #theme-btn')) $('#theme-panel').classList.add('hidden'); });
function applySettings() {
  root.classList.toggle('cur-on', !!S.cursor && fineBox);
  root.classList.toggle('calm', reduced);
  root.style.fontSize = S.size + '%';
  $('#bg').style.display = S.bg ? '' : 'none';
  setSmooth(!!S.smooth && !reduced);
  $$('[data-set]').forEach(i => { if (i.type === 'checkbox') i.checked = !!S[i.dataset.set]; else i.value = S[i.dataset.set]; });
  $('#size-val').textContent = S.size + '%';
}
$$('[data-set]').forEach(i => i.addEventListener('input', () => {
  const k = i.dataset.set;
  S[k] = i.type === 'checkbox' ? i.checked : +i.value;
  saveS();
  if (k === 'reduce') { location.reload(); return; }
  applySettings();
}));
$('#set-reset').addEventListener('click', () => { ['soudhaSet', 'soudhaTheme', 'soudhaAccent'].forEach(k => store.del(k)); location.reload(); });
applySettings();

$$('[data-theme-pick]').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.themePick)));
$('#accent-pick').addEventListener('input', e => setAccent(e.target.value));
{
  const t = store.get('soudhaTheme'), a = store.get('soudhaAccent');
  if (t) root.setAttribute('data-theme', t);
  if (a && !(h => { const [r, g, b] = hexRgb(h), m = Math.max(r, g, b), n = Math.min(r, g, b); if (m === n) return false; let H = m === r ? ((g - b) / (m - n)) * 60 : m === g ? (2 + (b - r) / (m - n)) * 60 : (4 + (r - g) / (m - n)) * 60; if (H < 0) H += 360; return H < 0; })(a)) { setAccent(a); $('#accent-pick').value = a; } else if (a) store.del('soudhaAccent');
}
readColors();

function wrapWords(el) {
  const txt = el.dataset.raw || el.textContent;
  el.dataset.raw = txt;
  el.innerHTML = txt.split(' ').map(w => `<span class="w"><span class="wi">${w}</span></span>`).join(' ');
}
function prepHeading(el) {
  wrapWords(el);
  gsap.set($$('.wi', el), { yPercent: el._shown ? 0 : 110 });
  if (el._t) return;
  el._t = ScrollTrigger.create({
    trigger: el, start: 'top 88%', once: true,
    onEnter: () => { el._shown = true; gsap.to($$('.wi', el), { yPercent: 0, duration: 1.1, stagger: .07, ease: 'expo.out' }); }
  });
}
function applyLang(l) {
  const dict = I18N[l] || I18N.en;
  $$('[data-i18n]').forEach(el => {
    const v = dict[el.dataset.i18n] ?? I18N.en[el.dataset.i18n];
    if (v === undefined) return;
    if (el.classList.contains('h2')) { el.dataset.raw = v; prepHeading(el); }
    else el.textContent = v;
  });
  root.lang = l;
  root.dir = l === 'ar' ? 'rtl' : 'ltr';
  $('#lang-code').textContent = l.toUpperCase();
  store.set('soudhaLang', l);
  ScrollTrigger.refresh();
}
$('#lang-btn').addEventListener('click', () => {
  const m = $('#lang-menu');
  m.classList.toggle('hidden');
  $('#lang-btn').setAttribute('aria-expanded', String(!m.classList.contains('hidden')));
});
$$('.lang-opt').forEach(b => b.addEventListener('click', () => { applyLang(b.dataset.lang); $('#lang-menu').classList.add('hidden'); }));
document.addEventListener('click', e => { if (!e.target.closest('#lang-btn') && !e.target.closest('#lang-menu')) $('#lang-menu').classList.add('hidden'); });

const fmtDay = d => d.toLocaleDateString('en-GB', { day: 'numeric', timeZone: 'Asia/Kolkata' });
const fmtMonthYear = d => d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
const fmtFull = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
$('#dates-text').textContent = `${fmtDay(CONFIG.start)}-${fmtDay(CONFIG.end)} ${fmtMonthYear(CONFIG.end)}`;
$('#deadline-long').textContent = `${fmtFull(CONFIG.deadline)} · 11:59 PM IST`;

function tick() {
  const diff = Math.max(0, CONFIG.start - new Date());
  $('#cd-days').textContent = pad(Math.floor(diff / 864e5));
  $('#cd-hours').textContent = pad(Math.floor(diff / 36e5) % 24);
  $('#cd-mins').textContent = pad(Math.floor(diff / 6e4) % 60);
  $('#cd-secs').textContent = pad(Math.floor(diff / 1e3) % 60);
}
tick();
setInterval(tick, 1000);

const heroTitle = $('#hero-title');
heroTitle.innerHTML = [...heroTitle.textContent].map(c => `<span class="lw"><span class="ltr">${c}</span></span>`).join('');
const heroYear = $('#hero-year');
heroYear.innerHTML = [...heroYear.textContent].map(c => `<span class="lw"><span class="ltr">${c}</span></span>`).join('');

const words = ['Innovate', 'Compete', 'Create', 'Conquer'];
let wi = 0;
setInterval(() => {
  wi = (wi + 1) % words.length;
  const w = $('#word');
  w.textContent = words[wi];
  w.classList.remove('word-in');
  void w.offsetWidth;
  w.classList.add('word-in');
}, 1700);

(function coverflow() {
  const cf = $('#cf'), st = $('#cf-stage'), bar = $('#cf-bar'), dotsEl = $('#cf-dots'), n = EVENTS.length, DUR = 4200;
  let idx = 0, prog = 0, hover = false, drag = false, moved = false, vis = false, sx0 = 0, last = performance.now();
  st.innerHTML = EVENTS.map((e, i) => `
    <button class="panel corners ev-card cf-item" data-i="${i}" data-cursor="VIEW" aria-label="${e.name}">
      <img class="ev-img" src="./${e.img}" alt="" loading="lazy" draggable="false" onerror="this.remove()">
      <div class="flex items-start justify-between"><span class="ev-num">${pad(i + 1)}</span><i class="fas ${e.icon} text-3xl t-accent"></i></div>
      <div>
        <div class="ev-desc text-sm t-muted leading-relaxed mb-3">${e.desc}</div>
        <h3 class="hd text-4xl font-bold leading-none mb-3">${e.name}</h3>
        <div class="flex items-center justify-between mono text-[11px] tracking-widest"><span class="t-accent">${e.type.toUpperCase()}</span><span class="t-muted">TEAM ${e.team}</span></div>
      </div>
    </button>`).join('');
  dotsEl.innerHTML = EVENTS.map((e, i) => `<button class="cf-dot" data-i="${i}" aria-label="Go to ${e.name}"></button>`).join('');
  const items = $$('.cf-item', st), dots = $$('.cf-dot', dotsEl);
  function layout() {
    const gap = Math.min(250, cf.clientWidth * .27);
    items.forEach((el, i) => {
      let d = ((i - idx) % n + n) % n;
      if (d > n / 2) d -= n;
      const a = Math.abs(d), s = Math.sign(d);
      const x = a === 0 ? 0 : s * (gap * .95 + (a - 1) * gap * .5);
      el.style.transform = `translate(-50%,-50%) translateX(${x}px) translateZ(${-a * 120}px) rotateY(${-s * Math.min(a, 2) * 34}deg) scale(${a === 0 ? 1 : .92})`;
      el.style.opacity = a > 3 ? 0 : a === 0 ? 1 : Math.max(.15, .7 - (a - 1) * .22);
      el.style.filter = a === 0 ? 'none' : `brightness(${Math.max(.45, .78 - a * .08)})`;
      el.style.zIndex = 10 - a;
      el.style.pointerEvents = a > 2 ? 'none' : 'auto';
      el.tabIndex = a === 0 ? 0 : -1;
      el.classList.toggle('act', a === 0);
    });
    dots.forEach((b, i) => b.classList.toggle('on', i === idx));
  }
  const go = i => { idx = (i + n) % n; prog = 0; layout(); };
  $$('[data-cat]').forEach(b => b.addEventListener('click', () => go(EVENTS.findIndex(e => e.type === b.dataset.cat))));
  $('#cf-prev').addEventListener('click', () => go(idx - 1));
  $('#cf-next').addEventListener('click', () => go(idx + 1));
  dotsEl.addEventListener('click', e => { const b = e.target.closest('.cf-dot'); if (b) go(+b.dataset.i); });
  st.addEventListener('click', e => {
    if (moved) return;
    const c = e.target.closest('.cf-item');
    if (!c) return;
    const i = +c.dataset.i;
    location.href = `events/${EVENTS[i].id}.html`;
  });
  cf.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(idx - 1); if (e.key === 'ArrowRight') go(idx + 1); });
  cf.addEventListener('pointerdown', e => { drag = true; moved = false; sx0 = e.clientX; });
  addEventListener('pointerup', e => {
    if (!drag) return;
    drag = false;
    const dx = e.clientX - sx0;
    if (Math.abs(dx) > 50) { moved = true; go(idx + (dx < 0 ? 1 : -1)); setTimeout(() => { moved = false; }, 60); }
  });
  addEventListener('pointercancel', () => { drag = false; });
  cf.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  cf.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hover = false; st.style.transform = ''; });
  cf.addEventListener('focusin', () => { hover = true; });
  cf.addEventListener('focusout', () => { hover = false; });
  cf.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduced) return;
    const r = cf.getBoundingClientRect();
    st.style.transform = `rotateX(${-((e.clientY - r.top) / r.height - .5) * 6}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 8}deg)`;
  });
  new IntersectionObserver(en => { vis = en[0].isIntersecting; }).observe(cf);
  addEventListener('resize', layout);
  (function tick(t) {
    requestAnimationFrame(tick);
    const dt = Math.min(100, t - last); last = t;
    const run = vis && !hover && !drag && S.auto && !reduced && !document.hidden;
    if (run) { prog += dt / DUR; if (prog >= 1) go(idx + 1); }
    bar.style.transform = `scaleX(${S.auto && !reduced ? prog : 0})`;
  })(last);
  layout();
})();
(function workshops() {
  $('#ws').innerHTML = WORKSHOPS.map((w, i) => `
    <article class="panel corners tilt p-8 reveal flex flex-col ws-card" data-tilt data-d="${i * .12}">
      <img class="ev-img" src="./${w.img}" alt="" loading="lazy" draggable="false" onerror="this.remove()">
      <div class="flex items-start justify-between mb-6"><span class="ev-num" style="font-size:6rem">${pad(i + 1)}</span><i class="fas ${w.icon} text-4xl t-accent"></i></div>
      <div class="mono text-[10px] tracking-[.3em] t-accent mb-2">${w.tag}</div>
      <h3 class="hd text-4xl font-extrabold mb-3">${w.name}</h3>
      <p class="t-muted mb-7 flex-1">${w.desc}</p>
      <div class="flex flex-wrap gap-3"><a href="workshops/${w.id}.html" class="btn !py-2.5 !px-5 text-sm" data-cursor="VIEW">View details</a><a href="register.html?pick=${w.id}" class="btn-ghost !py-2.5 !px-5 text-sm">Register</a></div>
    </article>`).join('');
})();

$('#gallery-scroll').innerHTML = GALLERY.map((g, i) => `
  <div class="gal-i panel relative overflow-hidden group" data-cursor="VIEW">
    <img src="./assets/gallery/${i + 1}.jpeg" alt="Soudha moment ${i + 1}" loading="lazy" draggable="false" class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" onerror="this.remove()">
    <div class="absolute inset-0 flex items-center justify-center" style="background:color-mix(in srgb,var(--accent) 12%,transparent)"><i class="fas ${g.i} text-5xl t-accent opacity-60"></i></div>
    <div class="absolute inset-x-0 bottom-0 px-4 py-2 mono text-[10px] tracking-widest" style="background:var(--bg)">SOUDHA MOMENTS · ${pad(i + 1)}</div>
  </div>`).join('');
{
  const gal = $('#gallery-scroll');
  let gd = false, gx = 0, gs = 0;
  gal.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; gd = true; gx = e.clientX; gs = gal.scrollLeft; gal.classList.add('drag'); });
  addEventListener('pointermove', e => { if (gd) gal.scrollLeft = gs - (e.clientX - gx); });
  addEventListener('pointerup', () => { gd = false; gal.classList.remove('drag'); });
  let gp = 0, gdir = 1, gpause = false, gvis = true, gwait = 0;
  new IntersectionObserver(en => { gvis = en[0].isIntersecting; }, { threshold: .1 }).observe(gal);
  ['pointerenter', 'focusin', 'touchstart'].forEach(t => gal.addEventListener(t, () => { gpause = true; }));
  ['pointerleave', 'focusout'].forEach(t => gal.addEventListener(t, () => { gpause = false; gp = gal.scrollLeft; }));
  gal.addEventListener('touchend', () => { setTimeout(() => { gpause = false; gp = gal.scrollLeft; }, 2500); });
  gal.addEventListener('wheel', () => { gp = gal.scrollLeft; }, { passive: true });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.ticker.add((time, dt) => {
    if (gpause || gd || !gvis || document.hidden) return;
    const max = gal.scrollWidth - gal.clientWidth; if (max <= 0) return;
    if (gwait > 0) { gwait -= dt; return; }
    gp += gdir * .045 * dt;
    if (gp >= max) { gp = max; gdir = -1; gwait = 1200; } else if (gp <= 0) { gp = 0; gdir = 1; gwait = 1200; }
    gal.scrollLeft = gp;
  });
  $('#gal-prev').addEventListener('click', () => gal.scrollBy({ left: -gal.clientWidth * .8, behavior: 'smooth' }));
  $('#gal-next').addEventListener('click', () => gal.scrollBy({ left: gal.clientWidth * .8, behavior: 'smooth' }));
}

$('#faq-list').innerHTML = FAQS.map((f, i) => `
  <details class="panel p-5 reveal" data-d="${i * .05}">
    <summary class="flex items-center justify-between cursor-pointer list-none hd text-2xl font-bold gap-4">${f.q}<i class="fas fa-chevron-down t-accent chev text-base"></i></summary>
    <p class="t-muted mt-3 leading-relaxed">${f.a}</p>
  </details>`).join('');

$('#contact-list').innerHTML = CONTACTS.map(c => `
  <li class="flex items-center gap-4"><i class="fas fa-user t-accent"></i><div><p class="font-medium">${c.name}</p><a href="tel:${c.phone}" class="text-sm t-muted">${c.phone}</a></div></li>`).join('');

const modal = $('#modal');
$('#r-name').textContent = D.help.name;
$('#r-phone').textContent = D.help.phone;
$('#r-phone').href = `tel:+91${D.help.phone}`;
$('#r-call').href = `tel:+91${D.help.phone}`;
function calcReg() {
  const F = D.fees, stay = $('#r-stay').checked ? F.stay : 0;
  const food = +($('input[name="food"]:checked') || { value: 0 }).value;
  const days = food === F.food[1] ? 1 : food === F.food[2] ? 2 : 0;
  const parts = ['Basic ₹' + F.base];
  if (stay) parts.push('Accommodation ₹' + stay);
  if (food) parts.push(`Food (${days === 1 ? '1 day' : '2 days'}) ₹${food}`);
  $('#r-summary').textContent = parts.join(' + ');
  $('#r-total').textContent = '₹' + (F.base + stay + food).toLocaleString('en-IN');
  $('#r-proceed').href = `register.html?stay=${stay ? 1 : 0}&food=${days}`;
}
$('#r-stay').addEventListener('change', calcReg);
$$('input[name="food"]').forEach(r => r.addEventListener('change', calcReg));
calcReg();
function openModal() { modal.classList.remove('hidden'); modal.classList.add('flex'); lockScroll(true); }
function closeModal() { modal.classList.add('hidden'); modal.classList.remove('flex'); lockScroll(false); }
$$('.open-register').forEach(b => b.addEventListener('click', openModal));
$('#modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); } });

const menu = $('#mobile-menu');
$('#menu-toggle').addEventListener('click', () => menu.classList.toggle('hidden'));
$$('#mobile-menu a').forEach(a => a.addEventListener('click', () => menu.classList.add('hidden')));

$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  const t = $(id);
  if (!t) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(t, { offset: -70, duration: 1.4 });
  else t.scrollIntoView({ behavior: 'smooth' });
}));
$('#to-top').addEventListener('click', () => { if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else scrollTo({ top: 0, behavior: 'smooth' }); });

const links = $$('.nav-link');
links.forEach(l => {
  const s = $(l.getAttribute('href'));
  if (s) ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: self => { if (self.isActive) links.forEach(x => x.classList.toggle('active', x === l)); } });
});


let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, curLabel = '';
const cur = $('#cur'), curtxt = $('#curtxt');
addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  curtxt.textContent = curLabel || `X ${String(Math.round(mx)).padStart(4, '0')} · Y ${String(Math.round(my + scrollY)).padStart(4, '0')}`;
});
document.addEventListener('mouseover', e => {
  const d = e.target.closest('[data-cursor]');
  curLabel = d ? d.dataset.cursor : '';
  const hot = e.target.closest('a, button, summary, select, input, textarea, [data-cursor]');
  cur.classList.toggle('hot', !!hot);
});
(function follow() {
  cx += (mx - cx) * .22; cy += (my - cy) * .22;
  cur.style.transform = `translate(${cx}px, ${cy}px)`;
  curtxt.style.left = cx + 'px'; curtxt.style.top = cy + 'px';
  requestAnimationFrame(follow);
})();

$$('.spot').forEach(s => s.addEventListener('mousemove', e => {
  const r = s.getBoundingClientRect();
  s.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  s.style.setProperty('--my', (e.clientY - r.top) + 'px');
}));

function bindTilt() {
  if (!fineBox) return;
  $$('[data-tilt]').forEach(el => {
    if (el._b) return;
    el._b = true;
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateX(${(.5 - y) * 10}deg) rotateY(${(x - .5) * 10}deg)`;
      el.style.setProperty('--gx', x * 100 + '%');
      el.style.setProperty('--gy', y * 100 + '%');
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
  $$('.btn, .btn-ghost').forEach(el => {
    if (el._m) return;
    el._m = true;
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .3 });
    });
    el.addEventListener('mouseleave', () => gsap.to(el, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,.5)' }));
  });
}
bindTilt();

function bindReveal() {
  $$('.reveal:not([data-bound])').forEach(el => {
    el.dataset.bound = '1';
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: .9, delay: parseFloat(el.dataset.d || 0), ease: 'power3.out', clearProps: 'transform', onStart: () => el.classList.add('in') }) });
  });
  $$('.clip:not([data-bound])').forEach(el => {
    el.dataset.bound = '1';
    gsap.set(el, { clipPath: 'inset(100% 0 0 0)' });
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.2, delay: parseFloat(el.dataset.d || 0), ease: 'expo.out' }) });
  });
}
bindReveal();

const city = SoudhaCity($('#bg'), () => C, S, reduced);

(function beamLab() {
  const MAT = { steel: { E: 200e9, I: 8e-5 }, concrete: { E: 30e9, I: 2e-3 }, timber: { E: 11e9, I: 3e-4 } };
  const load = $('#load'), spanR = $('#span'), mat = $('#mat');
  function update() {
    const P = +load.value * 1000, L = +spanR.value, m = MAT[mat.value];
    const mm = P * Math.pow(L, 3) / (48 * m.E * m.I) * 1000;
    const allow = L * 1000 / 360;
    const r = mm / allow;
    const vis = Math.min(95, r * 18);
    $('#beam-path').setAttribute('d', `M70 100 Q300 ${100 + 2 * vis} 530 100`);
    $('#load-g').setAttribute('transform', `translate(0 ${vis})`);
    $('#load-txt').textContent = `${load.value} kN`;
    $('#span-txt').textContent = `L = ${L} m`;
    $('#load-val').textContent = load.value;
    $('#span-val').textContent = L;
    $('#r-def').textContent = mm < 10 ? mm.toFixed(1) : Math.round(mm);
    $('#r-allow').textContent = allow.toFixed(1);
    $('#r-ratio').textContent = Math.round(r * 100) + '%';
    const st = $('#beam-status');
    const state = r <= .7 ? ['SAFE', C.accent] : r <= 1 ? ['NEAR LIMIT', C.accent2] : ['FAILS L/360', '#ff4d4d'];
    st.textContent = state[0];
    st.style.color = state[1];
    st.style.borderColor = state[1];
    $('#beam-path').setAttribute('stroke', state[1]);
  }
  [load, spanR, mat].forEach(el => el.addEventListener('input', update));
  document.addEventListener('themechange', update);
  update();
})();

(function stackGame() {
  const c = $('#stack'), g = c.getContext('2d');
  const W = c.width, H = c.height, BH = 28, G = 44, W0 = 170;
  const wy = i => H - G - (i + 1) * BH;
  let blocks, cur, speed, over, started = false, combo, cam, camT, debris, parts, pops, shake, flash, tm = 0, vis = false;
  let best = +store.get('stackBest') || 0;
  const stars = Array.from({ length: 46 }, (_, i) => ({ x: (i * 97) % W, y: (i * 53) % H, r: .6 + (i % 4) * .4, s: 1 + (i % 5) * .6 }));
  const sky = Array.from({ length: 14 }, (_, i) => ({ x: i * 28 - 6, w: 20 + (i * 7) % 16, h: 50 + ((i * 37) % 110) }));
  const hud = () => { $('#stack-score').textContent = blocks.length - 1; $('#stack-best').textContent = best; $('#stack-combo').textContent = combo; };
  function reset() { blocks = [{ x: W / 2 - W0 / 2, w: W0 }]; cur = { x: 0, w: W0, dir: 1 }; speed = 2.6; over = false; combo = 0; cam = 0; camT = 0; debris = []; parts = []; pops = []; shake = 0; flash = 0; hud(); }
  const burst = (x, y, n, col) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 5, vy: -Math.random() * 4 - 1, life: 1, col, r: 1.5 + Math.random() * 2 }); };
  const pop = (txt, x, y, col) => pops.push({ txt, x: Math.max(70, Math.min(W - 70, x)), y, life: 1, col });
  function drop() {
    if (!started) { started = true; return; }
    if (over) { reset(); return; }
    const top = blocks[blocks.length - 1], n = blocks.length;
    const l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w), ov = r - l;
    if (ov <= 3) {
      over = true; shake = 16; flash = 1;
      debris.push({ x: cur.x, y: wy(n), w: cur.w, vx: cur.dir * 1.2, vy: 0, rot: 0, vr: cur.dir * .04, i: n });
      if (n - 1 > best) { best = n - 1; store.set('stackBest', best); }
      hud(); return;
    }
    let nx = l, nw = ov;
    if (Math.abs(cur.x - top.x) <= 4) {
      combo++; nx = top.x; nw = top.w;
      if (combo >= 3 && nw < W0) { nw = Math.min(W0, nw + 8); nx = Math.max(0, nx - 4); }
      flash = .6; burst(nx + nw / 2, wy(n), 18, C.ink);
      pop(combo > 1 ? `PERFECT x${combo}` : 'PERFECT', nx + nw / 2, wy(n) - 8, C.accent);
    } else {
      combo = 0;
      if (cur.x < top.x) debris.push({ x: cur.x, y: wy(n), w: top.x - cur.x, vx: -1, vy: 0, rot: 0, vr: -.03, i: n });
      else debris.push({ x: top.x + top.w, y: wy(n), w: cur.x + cur.w - top.x - top.w, vx: 1, vy: 0, rot: 0, vr: .03, i: n });
      burst(nx + nw / 2, wy(n), 6, C.accent2);
    }
    blocks.push({ x: nx, w: nw });
    const nd = -cur.dir;
    cur = { x: nd > 0 ? 0 : W - nw, w: nw, dir: nd };
    speed = Math.min(6.4, speed + .13);
    camT = Math.max(0, (blocks.length - 8) * BH);
    hud();
  }
  function blk(x, y, w, i, a) {
    const col = mixHex(C.accent, C.accent2, Math.abs(((i * .16) % 2) - 1));
    const gr = g.createLinearGradient(0, y, 0, y + BH);
    gr.addColorStop(0, mixHex(col, '#ffffff', .18)); gr.addColorStop(1, mixHex(col, '#000000', .3));
    g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x, y, w, BH - 2);
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, y, w, 3);
    g.fillStyle = 'rgba(0,0,0,.3)';
    for (let wx = x + 9; wx + 9 < x + w - 3; wx += 17) g.fillRect(wx, y + 9, 9, 10);
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.5; g.strokeRect(x + .75, y + .75, w - 1.5, BH - 3.5);
    g.globalAlpha = 1;
  }
  function overlay(t1, t2, t3, col) {
    g.fillStyle = 'rgba(0,0,0,.66)'; g.fillRect(0, H / 2 - 74, W, 148);
    g.textAlign = 'center';
    g.fillStyle = col; g.font = '800 34px Barlow Condensed'; g.fillText(t1, W / 2, H / 2 - 22);
    g.fillStyle = '#ffffff'; g.font = '12px JetBrains Mono'; g.fillText(t2, W / 2, H / 2 + 12);
    if (t3) { g.globalAlpha = .55 + .45 * Math.sin(tm * 5); g.fillStyle = C.accent; g.fillText(t3, W / 2, H / 2 + 44); g.globalAlpha = 1; }
  }
  new IntersectionObserver(en => { vis = en[0].isIntersecting; }).observe(c);
  function frame() {
    requestAnimationFrame(frame);
    if (!vis) return;
    tm += .016;
    if (started && !over) { cur.x += speed * cur.dir; if (cur.x < 0) { cur.x = 0; cur.dir = 1; } if (cur.x + cur.w > W) { cur.x = W - cur.w; cur.dir = -1; } }
    cam += (camT - cam) * .1;
    debris.forEach(d => { d.vy += .4; d.y += d.vy; d.x += d.vx; d.rot += d.vr; });
    debris = debris.filter(d => d.y + cam < H + 80);
    parts.forEach(p => { p.vy += .18; p.x += p.vx; p.y += p.vy; p.life -= .025; });
    parts = parts.filter(p => p.life > 0);
    pops.forEach(p => { p.y -= .6; p.life -= .018; });
    pops = pops.filter(p => p.life > 0);
    shake *= .88; flash *= .9;

    g.save(); g.clearRect(0, 0, W, H);
    if (shake > .5) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    const sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, C.bg); sg.addColorStop(1, C.bg2);
    g.fillStyle = sg; g.fillRect(-20, -20, W + 40, H + 40);
    g.fillStyle = C.ink;
    stars.forEach(s => { g.globalAlpha = .2 + .5 * Math.abs(Math.sin(tm * s.s + s.x)); g.fillRect(s.x, (s.y + cam * .25) % H, s.r, s.r); });
    g.globalAlpha = .1; g.fillStyle = C.accent;
    sky.forEach(b => g.fillRect(b.x, H - G - b.h + cam * .35, b.w, b.h + 260));
    g.globalAlpha = 1;
    if (started && !over) { g.font = '900 120px Barlow Condensed'; g.textAlign = 'center'; g.globalAlpha = .08; g.fillStyle = C.ink; g.fillText(blocks.length - 1, W / 2, 190); g.globalAlpha = 1; }
    const gy = H - G + cam;
    g.fillStyle = '#111'; g.fillRect(0, gy, W, G + 60);
    g.fillStyle = C.accent;
    for (let x = -20; x < W; x += 28) { g.beginPath(); g.moveTo(x, gy); g.lineTo(x + 14, gy); g.lineTo(x + 4, gy + 8); g.lineTo(x - 10, gy + 8); g.fill(); }
    blocks.forEach((b, i) => { const y = wy(i) + cam; if (y < H && y > -BH) blk(b.x, y, b.w, i, over ? .8 : 1); });
    debris.forEach(d => { g.save(); g.translate(d.x + d.w / 2, d.y + cam + BH / 2); g.rotate(d.rot); blk(-d.w / 2, -BH / 2, d.w, d.i, .9); g.restore(); });
    if (started && !over) {
      const y = wy(blocks.length) + cam, cx = cur.x + cur.w / 2, top = blocks[blocks.length - 1];
      g.fillStyle = C.accent2; g.fillRect(0, 8, W, 6); g.fillStyle = C.accent; g.fillRect(cx - 10, 4, 20, 14);
      g.strokeStyle = C.muted; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, 18); g.lineTo(cx, y); g.stroke();
      g.save(); g.setLineDash([3, 5]); g.globalAlpha = .35; g.strokeStyle = C.ink; g.beginPath();
      g.moveTo(top.x, y + BH); g.lineTo(top.x, wy(blocks.length - 1) + cam); g.moveTo(top.x + top.w, y + BH); g.lineTo(top.x + top.w, wy(blocks.length - 1) + cam); g.stroke(); g.restore();
      g.shadowColor = C.accent; g.shadowBlur = 16; blk(cur.x, y, cur.w, blocks.length, 1); g.shadowBlur = 0;
    }
    parts.forEach(p => { g.globalAlpha = p.life; g.fillStyle = p.col; g.fillRect(p.x, p.y + cam, p.r, p.r); });
    g.globalAlpha = 1; g.textAlign = 'center'; g.font = '800 24px Barlow Condensed';
    pops.forEach(p => { g.globalAlpha = p.life; g.fillStyle = p.col; g.fillText(p.txt, p.x, p.y + cam); });
    g.globalAlpha = 1;
    if (flash > .02) { g.fillStyle = `rgba(255,255,255,${flash * .18})`; g.fillRect(0, 0, W, H); }
    g.restore();
    if (!started) overlay('TAP TO START', 'stack floors · land them perfectly', 'tap · click · space', C.accent);
    else if (over) overlay('STRUCTURE COLLAPSED', `FLOORS ${blocks.length - 1} · BEST ${best}`, 'tap to rebuild', '#ff4d4d');
  }
  c.addEventListener('pointerdown', e => { e.preventDefault(); c.focus({ preventScroll: true }); drop(); });
  c.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); drop(); } });
  reset();
  frame();
})();

const mqState = { v: 0 };
function marquee(el, dur) {
  const tl = gsap.to(el, { xPercent: -50, duration: dur, ease: 'none', repeat: -1 });
  return tl;
}
const mq1 = marquee($('#mq1'), 26);
if (reduced) { mq1.pause(); }
{
  let last = scrollY;
  gsap.ticker.add(() => {
    const v = scrollY - last;
    last = scrollY;
    mqState.v += (v - mqState.v) * .12;
    const k = 1 + Math.min(6, Math.abs(mqState.v) * .35);
    const dir = mqState.v < -0.5 ? -1 : 1;
    mq1.timeScale(k * dir);
  });
}

const nav = $('#topnav');
const gaugeFill = $('#gauge-fill'), gaugeLvl = $('#gauge-lvl');
let lastY = 0, navHidden = false;
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? scrollY / max : 0;
  $('#progress').style.width = (p * 100) + '%';
  gaugeFill.style.height = (p * 100) + '%';
  gaugeLvl.textContent = 'LVL ' + pad(Math.round(p * 24));
  nav.classList.toggle('solid', scrollY > 40);
  const d = scrollY - lastY;
  if (Math.abs(d) > 6) {
    const hide = d > 0 && scrollY > 300 && menu.classList.contains('hidden');
    if (hide !== navHidden) { navHidden = hide; gsap.to(nav, { yPercent: hide ? -100 : 0, duration: .5, ease: 'power3.out' }); }
    lastY = scrollY;
  }
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

function setupScroll() {
  $$('[data-count]').forEach(el => {
    ScrollTrigger.create({
      trigger: el, start: 'top 92%', once: true,
      onEnter: () => { const o = { v: 0 }, end = +el.dataset.count; gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } }); }
    });
  });

  const sp = $('#scrub-p');
  sp.innerHTML = sp.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
  gsap.to($$('span', sp), { opacity: 1, stagger: .12, ease: 'none', scrollTrigger: { trigger: sp, start: 'top 82%', end: 'bottom 48%', scrub: true } });

  $$('[data-speed]').forEach(el => {
    gsap.to(el, { y: () => -parseFloat(el.dataset.speed) * 140, ease: 'none', scrollTrigger: { trigger: el, scrub: true, start: 'top bottom', end: 'bottom top' } });
  });

}
setupScroll();

applyLang((() => {
  const q = new URLSearchParams(location.search).get('lang');
  const saved = store.get('soudhaLang');
  const nl = (navigator.language || 'en').slice(0, 2);
  return [q, saved, nl].find(l => l && I18N[l]) || 'en';
})());

function intro() {
  gsap.set($$('#hero-title .ltr, #hero-year .ltr'), { yPercent: 115 });
  gsap.set('.hero-in', { opacity: 0, y: 40 });
  gsap.set('#topnav', { yPercent: -100 });
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  if (city.U) tl.to(city.U.uRise, { value: 1, duration: 3.4 }, 0);
  tl.to('#topnav', { yPercent: 0, duration: 1.1 }, .3)
    .to($$('#hero-title .ltr'), { yPercent: 0, duration: 1.3, stagger: .07, clearProps: 'transform' }, .2)
    .to($$('#hero-year .ltr'), { yPercent: 0, duration: 1.3, stagger: .07, clearProps: 'transform' }, .55)
    .to('.hero-in', { opacity: 1, y: 0, duration: 1.1, stagger: .12, clearProps: 'transform' }, .6);
}

function boot() {
  const seen = (() => { try { const v = sessionStorage.getItem('soudhaSeen'); sessionStorage.setItem('soudhaSeen', '1'); return !!v; } catch (e) { return false; } })();
  const bar = $('#pre-bar'), num = $('#pre-num'), st = $('#pre-status'), o = { v: 0 };
  const TW = [{ x: 110, w: 40, n: 7 }, { x: 158, w: 52, n: 9 }, { x: 218, w: 40, n: 6 }, { x: 266, w: 56, n: 8 }];
  let fh = '';
  for (let lv = 0; lv < 9; lv++) TW.forEach(t => {
    if (lv >= t.n) return;
    const y = 238 - (lv + 1) * 14;
    fh += `<g class="fl"><rect x="${t.x}" y="${y}" width="${t.w}" height="13" style="fill:color-mix(in srgb,var(--accent) 16%,transparent)"/><path d="M${t.x + 6} ${y + 6.5}h${t.w - 12}" stroke-opacity=".45" stroke-dasharray="4 4"/></g>`;
  });
  $('#pre-floors').innerHTML = fh;
  const fl = $$('#pre-floors .fl');
  const paths = $$('#pre-svg .pdraw');
  paths.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  gsap.to(paths, { strokeDashoffset: 0, duration: 1.3, stagger: .12, ease: 'power2.inOut' });
  if (!reduced) {
    gsap.to('#pre-jib', { rotation: 1.4, svgOrigin: '64 34', duration: 1.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to('#pre-hook', { rotation: 5, svgOrigin: '190 34', duration: 1.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.fromTo('#pre-title', { letterSpacing: '.5em', opacity: 0 }, { letterSpacing: '.12em', opacity: 1, duration: 1.5, ease: 'expo.out' });
  }
  const PH = [[0, 'SURVEYING SITE'], [20, 'POURING FOUNDATION'], [45, 'RAISING STRUCTURE'], [75, 'FITTING OUT'], [92, 'FINAL INSPECTION']];
  let shown = 0;
  const loaded = new Promise(res => { if (document.readyState === 'complete') res(); else addEventListener('load', res); });
  const anim = new Promise(res => gsap.to(o, {
    v: 100, duration: reduced ? .3 : seen ? .6 : 3.2, ease: 'power2.inOut',
    onUpdate: () => {
      bar.style.width = o.v + '%';
      num.textContent = String(Math.round(o.v)).padStart(3, '0');
      const k = Math.floor(o.v / 100 * fl.length);
      while (shown < k) fl[shown++].classList.add('on');
      st.textContent = PH.filter(p => o.v >= p[0]).pop()[1];
    },
    onComplete: () => { while (shown < fl.length) fl[shown++].classList.add('on'); res(); }
  }));
  Promise.all([loaded, anim]).then(() => {
    ScrollTrigger.refresh();
    st.textContent = 'STRUCTURE READY';
    gsap.timeline({ onComplete: () => { $('#preloader').style.display = 'none'; gsap.killTweensOf(['#pre-jib', '#pre-hook']); booted = true; if (lenis) lenis.start(); const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (t) { if (lenis) lenis.scrollTo(t, { offset: -70, immediate: true, force: true }); else t.scrollIntoView(); } } })
      .to({}, { duration: .35 })
      .to('#preloader .core', { opacity: 0, scale: .94, duration: .55, ease: 'power2.in' })
      .to('#preloader .pre-grid, #preloader .pre-scan, #preloader .pre-corner', { opacity: 0, duration: .45 }, '<')
      .fromTo('#preloader .pre-line', { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: .55, ease: 'expo.out' }, '<.15')
      .to('#preloader .top', { yPercent: -100, duration: 1.05, ease: 'expo.inOut' }, '>-.05')
      .to('#preloader .bot', { yPercent: 100, duration: 1.05, ease: 'expo.inOut' }, '<')
      .to('#preloader .pre-line', { opacity: 0, duration: .4 }, '<.2')
      .add(intro, '<.35');
  });
}
$('#amb-apply').href = 'https://wa.me/91' + D.help.phone + '?text=' + encodeURIComponent('Hi, I want to be a Campus Ambassador for SOUDHA’26. My name and college: ');
boot();
