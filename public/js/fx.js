(function () {
  const { reduced, colors, D, find } = Soudha;
  const cv = document.getElementById('bg'), g = cv.getContext('2d');
  if (!g) return;
  const page = document.body.dataset.page, item = find(document.body.dataset.id);
  const mode = item && item.cat === 'workshop' ? 'radar' : item && item.cat === 'nonTechnical' ? 'party' : page === 'event' ? 'truss' : 'calm';
  const rnd = (a, b) => a + Math.random() * (b - a);
  let W = 0, H = 0, pts = [], bits = [], mx = -999, my = -999, raf = 0, last = 0;

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, W * H / 22000) * (mode === 'calm' ? .6 : 1));
    pts = Array.from({ length: n }, () => ({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-.18, .18), vy: rnd(-.18, .18), r: rnd(1, 2.4) }));
    bits = mode === 'party' ? Array.from({ length: 40 }, () => ({ x: rnd(0, W), y: rnd(0, H), s: rnd(5, 13), v: rnd(.25, .8), a: rnd(0, 6.3), k: Math.floor(rnd(0, 3)) })) : [];
  }

  function glow(x, y, r, col, alpha) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(1, 'transparent');
    g.globalAlpha = alpha; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function line(x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  function ring(x, y, r, a0, a1) { g.beginPath(); g.arc(x, y, r, a0 || 0, a1 === undefined ? Math.PI * 2 : a1); g.stroke(); }

  function dial(x, y, r, t) {
    g.globalAlpha = .22;
    ring(x, y, r); ring(x, y, r * .72);
    g.setLineDash([4, 10]); ring(x, y, r * .86, t * .08, t * .08 + Math.PI * 2); g.setLineDash([]);
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * Math.PI * 2 + t * .05, l = i % 6 ? 6 : 14;
      line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r - l), y + Math.sin(a) * (r - l));
    }
    line(x - r * 1.15, y, x + r * 1.15, y); line(x, y - r * 1.15, x, y + r * 1.15);
  }

  function draw(ms) {
    const t = ms / 1000, C = colors(), sy = scrollY;
    g.globalAlpha = 1; g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    glow(W * (.8 + Math.sin(t * .13) * .1), H * (.2 + Math.cos(t * .17) * .12), Math.max(W, H) * .55, C.accent, .14);
    glow(W * (.12 + Math.cos(t * .11) * .1), H * (.85 + Math.sin(t * .15) * .1), Math.max(W, H) * .5, C.accent2, .12);
    if (mx > -999) glow(mx, my, 220, C.accent, .1);

    const step = 48, ox = (t * 6) % step, oy = (t * 4 - sy * .15) % step;
    g.strokeStyle = C.accent; g.lineWidth = 1; g.globalAlpha = .055;
    for (let x = ox - step; x < W + step; x += step) line(x, 0, x, H);
    for (let y = oy - step; y < H + step; y += step) line(0, y, W, y);

    dial(W * .9, H * .28 - sy * .08, Math.min(W, H) * .3, t);
    if (mode !== 'calm') dial(W * .06, H * .92, Math.min(W, H) * .2, -t * 1.6);

    if (mode === 'radar') {
      const x = W * .9, y = H * .28 - sy * .08, r = Math.min(W, H) * .3, a = t * .9;
      g.fillStyle = C.accent;
      for (let i = 0; i < 14; i++) { g.globalAlpha = .12 * (1 - i / 14); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a - (i + 1) * .07, a - i * .07); g.fill(); }
      for (let i = 0; i < 3; i++) { const k = (t * .25 + i / 3) % 1; g.globalAlpha = .3 * (1 - k); ring(x, y, r * (1 + k)); }
    }

    for (let c = 0; c < 6; c++) {
      g.globalAlpha = .2 - c * .022;
      g.strokeStyle = c % 2 ? C.accent2 : C.accent;
      g.beginPath();
      for (let x = 0; x <= W + 20; x += 20) {
        const y = H - 40 - c * 34 + Math.sin(x * .006 + t * .5 + c * .7) * 22 + Math.sin(x * .017 - t * .32 + c) * 10;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    }

    g.strokeStyle = C.accent; g.fillStyle = C.accent;
    pts.forEach((p, i) => {
      p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
      const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
      if (d < 130 && d > 1) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
      g.globalAlpha = .6; g.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r * 1.4, p.r * 1.4);
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j], k = Math.hypot(p.x - q.x, p.y - q.y);
        if (k < 120) { g.globalAlpha = .22 * (1 - k / 120); line(p.x, p.y, q.x, q.y); }
      }
    });

    bits.forEach(b => {
      b.y -= b.v; b.a += .012;
      if (b.y < -20) { b.y = H + 20; b.x = rnd(0, W); }
      g.save(); g.translate(b.x + Math.sin(b.a * 2) * 14, b.y); g.rotate(b.a);
      g.globalAlpha = .4; g.strokeStyle = b.k === 1 ? C.accent2 : C.accent;
      if (b.k === 0) g.strokeRect(-b.s / 2, -b.s / 2, b.s, b.s);
      else if (b.k === 1) ring(0, 0, b.s / 2);
      else { g.beginPath(); g.moveTo(0, -b.s / 1.6); g.lineTo(b.s / 1.8, b.s / 2); g.lineTo(-b.s / 1.8, b.s / 2); g.closePath(); g.stroke(); }
      g.restore();
    });
    g.globalAlpha = 1;
  }

  function loop(ms) {
    raf = requestAnimationFrame(loop);
    if (cv.style.display === 'none' || ms - last < 30) return;
    last = ms; draw(ms);
  }
  const still = () => { if (reduced) draw(0); };
  size();
  addEventListener('resize', () => { size(); still(); });
  document.addEventListener('themechange', still);
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { mx = my = -999; });
  if (reduced) draw(0);
  else { raf = requestAnimationFrame(loop); document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(loop); }); }
})();
