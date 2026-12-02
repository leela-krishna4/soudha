(function () {
  const D = window.SOUDHA, I18N = window.I18N;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, base = document.body.dataset.root || '', page = document.body.dataset.page || '';
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = v => '₹' + Number(v || 0).toLocaleString('en-IN');
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const S = { bg: true, cursor: true, smooth: true, auto: true, reduce: false, size: 100 };
  try { Object.assign(S, JSON.parse(store.get('soudhaSet') || '{}')); } catch (e) {}
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || !!S.reduce;
  const fine = matchMedia('(pointer: fine)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  if (hasGsap) { gsap.registerPlugin(ScrollTrigger); root.classList.add('js'); }

  let C = {};
  function readColors() {
    const cs = getComputedStyle(root), g = n => cs.getPropertyValue(n).trim();
    C = { accent: g('--accent'), accent2: g('--accent2'), ink: g('--ink'), bg: g('--bg'), bg2: g('--bg2'), muted: g('--muted') };
    document.dispatchEvent(new Event('themechange'));
  }
  const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixHex = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return '#' + A.map((v, i) => Math.round(v * (1 - t) + B[i] * t).toString(16).padStart(2, '0')).join(''); };
  function setAccent(hex) {
    const [r, g, b] = hexRgb(hex), lum = (.299 * r + .587 * g + .114 * b) / 255;
    root.style.setProperty('--accent', hex);
    root.style.setProperty('--accent2', mixHex(hex, '#ff4d00', .45));
    root.style.setProperty('--line', `rgba(${r},${g},${b},.26)`);
    root.style.setProperty('--grid', `rgba(${r},${g},${b},.08)`);
    root.style.setProperty('--onaccent', lum > .55 ? '#111111' : '#ffffff');
    store.set('soudhaAccent', hex);
    readColors();
  }
  const warm = h => { const [r, g, b] = hexRgb(h), m = Math.max(r, g, b), n = Math.min(r, g, b); if (m === n) return false; let H = m === r ? ((g - b) / (m - n)) * 60 : m === g ? (2 + (b - r) / (m - n)) * 60 : (4 + (r - g) / (m - n)) * 60; if (H < 0) H += 360; return H < 0; };
function setTheme(name) {
    ['--accent', '--accent2', '--line', '--grid', '--onaccent'].forEach(p => root.style.removeProperty(p));
    root.setAttribute('data-theme', name);
    store.set('soudhaTheme', name); store.del('soudhaAccent');
    readColors();
  }

  const home = base + 'index.html';
  const navKeys = ['about', 'events', 'lab', 'workshops', 'gallery', 'faq', 'contact'];
  const navActive = { event: 'events', workshop: 'workshops' }[page];
  const navLinks = cls => navKeys.map(k => `<a href="${home}#${k}" class="${cls}${cls && navActive === k ? ' active' : ''}" data-i18n="nav_${k}">${k}</a>`).join('');
  const toggle = (k, l) => `<label class="tg"><span>${l}</span><input type="checkbox" data-set="${k}"><i></i></label>`;
  const swatch = (n, bg, ac, label) => `<button data-theme-pick="${n}" class="h-9 border bd-line" style="background:linear-gradient(135deg,${bg} 50%,${ac} 50%)" title="${label}" aria-label="${label} theme"></button>`;
  const logo = '<svg viewBox="0 0 64 64" class="h-11 w-11" fill="none" stroke="var(--accent)" stroke-width="3"><path d="M10 44a24 24 0 1 1 44 0" stroke-linecap="round"/><path d="M18 50V30h6v20M27 50V22h6v28M36 50V32h6v18M45 50V38h5v12" stroke-width="2.5"/><path d="M8 52h48" stroke-linecap="round"/></svg>';

  document.body.insertAdjacentHTML('afterbegin', `
<a href="#main" class="skip">Skip to content</a>
<div id="curtain" aria-hidden="true"><div class="half top"></div><div class="half bot"></div><div class="core hd text-5xl md:text-6xl font-black">SOUDHA<span class="t-accent">’26</span></div></div>
<canvas id="bg" aria-hidden="true"></canvas><div id="progress"></div><div id="cur"></div><div id="curtxt">X 0000 · Y 0000</div>
<aside id="gauge" class="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-50 flex-col items-center gap-3 h-[44vh] mono text-[10px]" aria-hidden="true"><span id="gauge-lvl" class="t-accent tracking-widest">LVL 00</span><div class="relative flex-1 flex items-stretch gap-1"><div class="ticks"></div><div class="relative w-[2px]" style="background:var(--line)"><div id="gauge-fill" class="absolute bottom-0 left-0 w-full" style="height:0;background:var(--accent)"></div></div></div><span class="t-muted tracking-widest">ELEV</span></aside>
<div id="set-wrap" class="fixed bottom-4 left-4 z-[70]">
  <div id="theme-panel" class="hidden panel corners mb-3 p-5 w-72 max-h-[70vh] overflow-y-auto pop" style="background:var(--bg2)">
    <div class="flex items-center justify-between mb-4"><div class="mono text-[10px] tracking-[.25em] t-accent">SETTINGS</div><button id="set-reset" class="mono text-[10px] tracking-widest t-muted">RESET ALL</button></div>
    <div class="mono text-[10px] tracking-[.2em] t-muted mb-2">PALETTE</div>
    <div class="grid grid-cols-4 gap-2 mb-4">${swatch('amber', '#0e1013', '#ffb703', 'Safety Amber')}${swatch('blueprint', '#041a3a', '#5ce1ff', 'Blueprint')}${swatch('eco', '#0b1410', '#7ee081', 'Eco Green')}${swatch('paper', '#f2efe6', '#d94f04', 'Drafting Paper')}</div>
    <label for="accent-pick" class="mono text-[10px] tracking-[.2em] t-muted block mb-2">CUSTOM ACCENT</label>
    <input id="accent-pick" type="color" value="#ffb703" class="w-full h-9 bg-transparent border bd-line p-0 mb-5">
    <div class="mono text-[10px] tracking-[.2em] t-muted mb-1">EXPERIENCE</div>${toggle('bg', 'Animated background')}${toggle('cursor', 'Custom cursor')}${toggle('smooth', 'Smooth scrolling')}${toggle('reduce', 'Reduce motion (reloads)')}
    <div class="pt-4"><label for="set-size" class="mono text-[10px] tracking-[.2em] t-muted block mb-2">TEXT SIZE · <span id="size-val" class="t-accent">100%</span></label><input id="set-size" type="range" min="90" max="120" step="5" data-set="size"></div>
  </div>
  <button id="theme-btn" class="btn !p-0 h-12 w-12" aria-label="Change theme"><i class="fas fa-sliders"></i></button>
</div>
<nav id="topnav" class="top-0 inset-x-0">
  <div class="max-w-[1500px] mx-auto px-4 lg:px-8 flex items-center justify-between h-20 gap-4">
    <a href="${home}" class="flex items-center gap-3 shrink-0" aria-label="Soudha’26 home">${logo}<div class="leading-tight ps-3 border-s bd-line"><div class="hd text-2xl font-extrabold tracking-wide">SOUDHA</div><div class="mono text-[9px] tracking-[.3em] t-accent">JNTUK · TECH FEST</div></div></a>
    <div class="hidden xl:flex items-center gap-6">${navLinks('nav-link')}</div>
    <div class="flex items-center gap-3">
      <div class="relative"><button id="lang-btn" class="flex items-center gap-2 border bd-line px-3 py-2 mono text-xs tracking-widest" aria-haspopup="true" aria-expanded="false"><i class="fas fa-globe t-accent"></i><span id="lang-code">EN</span></button>
        <div id="lang-menu" class="hidden absolute end-0 mt-2 panel corners p-2 pop" style="background:var(--bg2)" role="menu">${[['en', 'English'], ['hi', 'हिन्दी'], ['te', 'తెలుగు'], ['es', 'Español'], ['ar', 'العربية']].map(l => `<button class="lang-opt block w-full text-start px-3 py-2" data-lang="${l[0]}" role="menuitem">${l[1]}</button>`).join('')}</div></div>
      <a href="${base}register.html" class="btn hidden sm:inline-flex !py-3 !px-6 text-sm" data-cursor="GO"><span data-i18n="register">Register Now</span><i class="fas fa-arrow-right rtl-flip"></i></a>
      <button id="menu-toggle" class="xl:hidden text-2xl t-accent" aria-label="Menu"><i class="fas fa-bars"></i></button>
    </div>
  </div>
  <div id="mobile-menu" class="hidden xl:hidden border-b bd-line max-h-[75vh] overflow-y-auto" style="background:var(--bg2)" data-lenis-prevent><div class="flex flex-col gap-4 px-6 py-5 font-medium uppercase tracking-wider text-sm">${navLinks('')}<a href="${base}ticket.html">My ID card</a><a href="${base}register.html" class="btn"><span data-i18n="register">Register Now</span></a></div></div>
</nav>
<div id="toast" role="status"></div>`);

  document.body.insertAdjacentHTML('beforeend', `
<footer class="foot veil">
  <div class="foot-tape" aria-hidden="true"></div>
  <div class="foot-glow" aria-hidden="true"></div>
  <div class="foot-in">
    <div class="foot-word hd font-black" dir="ltr" aria-hidden="true">SOUDHA’26</div>
    <div class="foot-grid">
      <div class="foot-col">
        <div class="foot-logo"><svg viewBox="0 0 64 64" class="h-12 w-12" fill="none" stroke="var(--accent)" stroke-width="3"><path d="M10 44a24 24 0 1 1 44 0" stroke-linecap="round"/><path d="M18 50V30h6v20M27 50V22h6v28M36 50V32h6v18M45 50V38h5v12" stroke-width="2.5"/><path d="M8 52h48" stroke-linecap="round"/></svg><div><div class="hd text-3xl font-extrabold leading-none">SOUDHA’26</div><div class="mono text-[10px] tracking-[.3em] t-accent mt-1">22–23 DEC 2026</div></div></div>
        <p class="t-muted text-sm mt-4 leading-relaxed">Department of Civil Engineering, JNTU Kakinada. Two days to build, test and compete.</p>
      </div>
      <div class="foot-col">
        <div class="foot-h">EXPLORE</div>
        <a href="${base}index.html#events">Events</a><a href="${base}index.html#workshops">Workshops</a><a href="${base}index.html#ambassador">Campus Ambassador</a><a href="${base}index.html#contact">Contact</a>
      </div>
      <div class="foot-col">
        <div class="foot-h">JOIN</div>
        <a href="${base}register.html">Register</a><a href="${base}ticket.html">My ID card</a><a href="tel:+917702721192">Accommodation: +91 7702 721 192</a>
      </div>
      <div class="foot-col">
        <div class="foot-h">FOLLOW</div>
        <div class="foot-soc"><a href="https://www.instagram.com/soudhajntuk?jplx=MW56YzExNWtueWxtNQ==" target="_blank" rel="noopener" aria-label="Instagram"><i class="fab fa-instagram"></i></a><a href="mailto:soudha2K27@gmail.com" aria-label="Email"><i class="fas fa-envelope"></i></a></div>
        <button id="to-top" class="btn-ghost mt-5" data-cursor="UP"><i class="fas fa-arrow-up"></i> Top</button>
      </div>
    </div>
    <div class="foot-bot">&copy; 2026 SOUDHA’26 · Department of Civil Engineering, JNTU Kakinada</div>
  </div>
</footer>`);

  let lenis = null;
  function setSmooth(on) {
    if (on && !lenis && typeof Lenis !== 'undefined' && hasGsap) { lenis = new Lenis({ lerp: .09, smoothWheel: true }); lenis.on('scroll', ScrollTrigger.update); }
    else if (!on && lenis) { lenis.destroy(); lenis = null; }
  }
  if (hasGsap) { gsap.ticker.add(t => { if (lenis) lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
  const lockScroll = on => { if (lenis) on ? lenis.stop() : lenis.start(); document.body.style.overflow = on ? 'hidden' : ''; };
  function scrollToEl(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -100, duration: 1.2 });
    else scrollTo({ top: el.getBoundingClientRect().top + scrollY - 100, behavior: reduced ? 'auto' : 'smooth' });
  }

  function applySettings() {
    root.classList.toggle('cur-on', !!S.cursor && fine);
    root.classList.toggle('calm', reduced);
    root.style.fontSize = S.size + '%';
    $('#bg').style.display = S.bg ? '' : 'none';
    setSmooth(!!S.smooth && !reduced);
    $$('[data-set]').forEach(i => { if (i.type === 'checkbox') i.checked = !!S[i.dataset.set]; else i.value = S[i.dataset.set]; });
    $('#size-val').textContent = S.size + '%';
  }
  if (/register/i.test(location.pathname)) $('#set-wrap').style.display = 'none';
  $('#theme-btn').addEventListener('click', () => $('#theme-panel').classList.toggle('hidden'));
  $$('[data-set]').forEach(i => i.addEventListener('input', () => {
    S[i.dataset.set] = i.type === 'checkbox' ? i.checked : +i.value;
    store.set('soudhaSet', JSON.stringify(S));
    if (i.dataset.set === 'reduce') location.reload(); else applySettings();
  }));
  $('#set-reset').addEventListener('click', () => { ['soudhaSet', 'soudhaTheme', 'soudhaAccent'].forEach(k => store.del(k)); location.reload(); });
  $$('[data-theme-pick]').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.themePick)));
  $('#accent-pick').addEventListener('input', e => setAccent(e.target.value));
  applySettings();
  { const t = store.get('soudhaTheme'), a = store.get('soudhaAccent'); if (t) root.setAttribute('data-theme', t); if (a && !warm(a)) { setAccent(a); $('#accent-pick').value = a; } else if (a) store.del('soudhaAccent'); }
  readColors();

  function applyLang(l) {
    const dict = I18N[l] || I18N.en;
    $$('[data-i18n]').forEach(el => { const v = dict[el.dataset.i18n] ?? I18N.en[el.dataset.i18n]; if (v !== undefined) el.textContent = v; });
    $('#lang-code').textContent = l.toUpperCase();
    root.lang = l;
    root.dir = l === 'ar' ? 'rtl' : 'ltr';
    store.set('soudhaLang', l);
  }
  $('#lang-btn').addEventListener('click', () => { const m = $('#lang-menu'); m.classList.toggle('hidden'); $('#lang-btn').setAttribute('aria-expanded', String(!m.classList.contains('hidden'))); });
  $$('.lang-opt').forEach(b => b.addEventListener('click', () => { applyLang(b.dataset.lang); $('#lang-menu').classList.add('hidden'); }));
  applyLang((() => { const q = new URLSearchParams(location.search).get('lang'), s = store.get('soudhaLang'), n = (navigator.language || 'en').slice(0, 2); return [q, s, n].find(l => l && I18N[l]) || 'en'; })());
  document.addEventListener('click', e => {
    if (!e.target.closest('#set-wrap')) $('#theme-panel').classList.add('hidden');
    if (!e.target.closest('#lang-btn, #lang-menu')) $('#lang-menu').classList.add('hidden');
  });
  $('#menu-toggle').addEventListener('click', () => $('#mobile-menu').classList.toggle('hidden'));
  $('#to-top').addEventListener('click', () => { if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else scrollTo({ top: 0, behavior: 'smooth' }); });

  function onScroll() {
    const max = root.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
    $('#progress').style.width = p * 100 + '%';
    $('#gauge-fill').style.height = p * 100 + '%';
    $('#gauge-lvl').textContent = 'LVL ' + pad(Math.round(p * 24));
    $('#topnav').classList.toggle('solid', scrollY > 40);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, label = '';
  const cur = $('#cur'), curtxt = $('#curtxt');
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; curtxt.textContent = label || `X ${String(Math.round(mx)).padStart(4, '0')} · Y ${String(Math.round(my + scrollY)).padStart(4, '0')}`; });
  document.addEventListener('mouseover', e => {
    const d = e.target.closest('[data-cursor]');
    label = d ? d.dataset.cursor : '';
    cur.classList.toggle('hot', !!e.target.closest('a, button, summary, select, input, textarea, label, [data-cursor], [role=checkbox]'));
  });
  (function follow() { cx += (mx - cx) * .22; cy += (my - cy) * .22; cur.style.transform = `translate(${cx}px, ${cy}px)`; curtxt.style.left = cx + 'px'; curtxt.style.top = cy + 'px'; requestAnimationFrame(follow); })();

  function bind() {
    if (hasGsap) $$('.reveal:not([data-bound])').forEach(el => {
      el.dataset.bound = '1';
      ScrollTrigger.create({ trigger: el, start: 'top 94%', once: true, onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: .8, delay: parseFloat(el.dataset.d || 0), ease: 'power3.out', clearProps: 'transform', onStart: () => el.classList.add('in') }) });
    });
    if (!fine || reduced) return;
    $$('[data-tilt]').forEach(el => {
      if (el._b) return; el._b = true;
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(.5 - y) * 8}deg) rotateY(${(x - .5) * 8}deg)`;
        el.style.setProperty('--gx', x * 100 + '%'); el.style.setProperty('--gy', y * 100 + '%');
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }
  function refresh() { bind(); if (hasGsap) ScrollTrigger.refresh(); }

  setTimeout(() => $('#curtain').classList.add('out'), reduced ? 0 : 250);
  setTimeout(() => $('#curtain').remove(), reduced ? 50 : 1200);

  let tt;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200); }

  async function api(path, body, headers) {
    let r;
    try { r = await fetch(path, { method: body ? 'POST' : 'GET', headers: Object.assign(body ? { 'content-type': 'application/json' } : {}, headers || {}), body: body ? JSON.stringify(body) : undefined }); }
    catch (e) { throw Object.assign(new Error('Cannot reach the server. Start it with "node server.js" and open http://localhost:3000.'), { status: 0 }); }
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j) throw Object.assign(new Error((j && j.error) || 'The registration server is not responding. Run "node server.js" and open http://localhost:3000.'), { status: r.status });
    return j;
  }

  const all = D.events.concat(D.workshops);
  const find = id => all.find(x => x.id === id);
  const href = e => base + (e.cat === 'workshop' ? 'workshops/' : 'events/') + e.id + '.html';
  const catName = c => ({ technical: 'Technical', nonTechnical: 'Non-Technical', workshop: 'Workshop' }[c] || c);

  function qr(el, text, size, fallback) {
    try {
      if (typeof QRCode === 'undefined') throw new Error('QR library not loaded');
      el.innerHTML = '';
      new QRCode(el, { text: String(text).replace(/[^\x20-\x7e]/g, ''), width: size, height: size, correctLevel: QRCode.CorrectLevel.M });
    } catch (e) {
      el.innerHTML = '';
      const p = document.createElement('div');
      p.style.cssText = 'color:#111;font:12px monospace;padding:8px;max-width:170px;word-break:break-all';
      p.textContent = fallback || 'QR code could not be shown';
      el.appendChild(p);
    }
  }

  window.Soudha = { qr, $, $$, D, base, pad, esc, inr, store, reduced, toast, api, bind, refresh, lockScroll, scrollToEl, all, find, href, catName, colors: () => C };
  setTimeout(refresh, 0);
})();
