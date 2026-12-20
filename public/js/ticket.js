(function () {
  const { $, D, esc, inr, store, toast, api, href, find, colors, refresh } = Soudha;
  if (location.protocol === 'file:') $('#main').insertAdjacentHTML('afterbegin', '<div class="wrap"><p class="panel p-5 mb-8 err">This page needs the server. Run "node server.js" and open http://localhost:3000/ticket.html</p></div>');
  const q = new URLSearchParams(location.search), id = q.get('id'), token = q.get('t');
  const STAT = { AWAITING_PAYMENT: ['UNPAID', 'st-pay', '#a1a1aa'], PAYMENT_SUBMITTED: ['VERIFYING', 'st-wait', '#fbbf24'], VERIFIED: ['CONFIRMED', 'st-ok', '#4ade80'], REJECTED: ['REJECTED', 'st-bad', '#f87171'] };
  const SUB = {
    AWAITING_PAYMENT: ['Unpaid', 'Your payment is not recorded as received. Pay by UPI below and submit the UTR to confirm your registration.'],
    PAYMENT_SUBMITTED: ["You're in", 'Payment submitted. The organisers will verify your UTR and your card will turn CONFIRMED.'],
    VERIFIED: ['Confirmed', 'Payment verified. Show this ID card at the venue. See you on 22 December.'],
    REJECTED: ['Rejected', 'Your payment was rejected. Read the reason, then submit the correct UTR below or contact the helpdesk.']
  };
  let cur = null, timer = null;
  const show = s => ['#find', '#view', '#bad'].forEach(x => $(x).classList.toggle('hidden', x !== s));

  function payBox(d) {
    const r = d.reg, box = $('#paybox'), due = r.status === 'AWAITING_PAYMENT' || r.status === 'REJECTED';
    box.classList.toggle('hidden', !due);
    if (!due) { box.dataset.on = ''; return; }
    const state = r.status + '|' + r.note;
    if (box.dataset.on === state) return;
    box.dataset.on = state;
    box.innerHTML = `<div class="mono text-[10px] tracking-[.3em] t-accent mb-4">PAY ${inr(r.amount)} BY UPI</div>
      <div id="pq" class="bg-white p-3 inline-block mb-4"></div>
      <div class="text-sm mb-4 break-all"><span class="t-muted">Pay to:</span> <b class="mono">${esc(d.upiId || 'not set (demo mode, do not send money)')}</b></div>
      ${d.upi ? `<a href="${esc(d.upi)}" class="btn w-full mb-4 sm:!hidden"><i class="fas fa-mobile-screen"></i> Open UPI app</a>` : ''}
      <label for="utr" class="lbl">12-DIGIT UTR / TRANSACTION ID</label><input id="utr" class="field mono tracking-widest" inputmode="numeric" maxlength="12" placeholder="412345678901">
      <p id="uerr" class="hidden err text-sm mt-2"></p><button id="ugo" class="btn w-full mt-4" type="button">Submit payment</button>`;
    Soudha.qr($('#pq'), d.upi || 'Soudha26 demo ' + r.id, 160, d.upiId ? 'Pay to ' + d.upiId : 'Demo mode');
    $('#utr').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, ''); });
    $('#ugo').addEventListener('click', async () => {
      const utr = $('#utr').value, er = $('#uerr');
      er.classList.add('hidden');
      try {
        if (utr.length !== 12) throw new Error('UTR must be exactly 12 digits.');
        await api('/api/pay', { id: r.id, token, utr });
        box.dataset.on = ''; toast('Payment submitted'); load();
      } catch (e) { er.textContent = e.message; er.classList.remove('hidden'); }
    });
  }

  function draw(d) {
    const r = d.reg, s = STAT[r.status];
    $('#v-title').textContent = SUB[r.status][0];
    $('#v-sub').textContent = SUB[r.status][1];
    const due = r.status === 'AWAITING_PAYMENT' || r.status === 'REJECTED';
    const reason = r.note || (r.status === 'REJECTED' ? 'No reason was given. Contact the helpdesk.' : '');
    const box = $('#v-note');
    box.classList.toggle('hidden', !due || !reason);
    box.innerHTML = due && reason ? `<div class="mono text-[10px] tracking-[.3em] mb-2">${r.status === 'REJECTED' ? 'REASON FOR REJECTION' : 'NOTE FROM ORGANISERS'}</div><div class="text-lg">${esc(reason)}</div>` : '';
    box.className = box.className.replace(/ st-(bad|pay)/g, '') + (r.status === 'REJECTED' ? ' st-bad' : ' st-pay');
    $('#c-stamp').textContent = s[0]; $('#c-stamp').className = 'stamp ' + s[1];
    $('#c-name').textContent = r.name; $('#c-college').textContent = r.college; $('#c-id').textContent = r.id;
    const chip = 'font-size:1.4cqw;padding:.3cqw 1cqw;border:1px solid rgba(255,255,255,.25)';
    $('#c-ev').innerHTML = r.events.slice(0, 4).map(e => `<span class="mono" style="${chip}">${esc(e.name.toUpperCase())}</span>`).join('') + (r.events.length > 4 ? `<span class="mono" style="${chip}">+${r.events.length - 4}</span>` : '');
    if (!cur) Soudha.qr($('#c-qr'), r.id, 270, r.id);
    const food = r.food ? (r.food === 2 ? 'Both days' : D.days[r.foodDay - 1]) : 'No';
    $('#sum').innerHTML = [['Status', s[0]], ...(due && reason ? [['Reason', reason]] : []), ['Name', r.name], ['Phone', r.phone], ['Email', r.email], ['College', r.college], ['Events', r.events.map(e => e.name + (e.lunch ? ' (with lunch)' : '')).join(', ')], ...Object.keys(r.teams || {}).map(k => ['Team · ' + ((find(k) || {}).name || k), r.teams[k].map(m => m.name).join(', ')]), ['Stay', r.stay ? r.stay + (r.stay > 1 ? ' people' : ' person') : 'No'], ['Food', r.food ? food + ' · ' + r.foodCount + (r.foodCount > 1 ? ' people' : ' person') : 'No'], ['Amount', inr(r.amount)], ['UTR', r.utr || '—']]
      .map(x => `<div class="flex justify-between gap-4 border-b bd-line pb-2"><span class="t-muted">${x[0]}</span><span class="text-end font-medium break-all">${esc(x[1])}</span></div>`).join('');
    $('#evlinks').innerHTML = r.events.filter(e => find(e.id)).map(e => `<a class="chip" href="${href(find(e.id))}">${esc(e.name)} <i class="fas fa-arrow-right ms-1"></i></a>`).join('');
    $('#wa').href = 'https://wa.me/91' + D.help.phone + '?text=' + encodeURIComponent('Hi, my Soudha’26 registration is ' + r.id + '.');
    payBox(d);
    cur = d; show('#view'); refresh();
    clearTimeout(timer);
    if (r.status === 'AWAITING_PAYMENT' || r.status === 'PAYMENT_SUBMITTED') timer = setTimeout(poll, 30000);
  }

  function poll() { if (document.hidden) { timer = setTimeout(poll, 30000); return; } load(); }

  async function load() {
    try {
      draw(await api('/api/ticket?id=' + encodeURIComponent(id) + '&t=' + encodeURIComponent(token)));
      store.set('soudhaTicket', JSON.stringify({ id, token }));
    } catch (e) {
      if (cur) { clearTimeout(timer); timer = setTimeout(load, 60000); return; }
      if (e.status === 404) store.del('soudhaTicket');
      $('#bad-msg').textContent = e.message;
      show('#bad');
    }
  }

  function png() {
    const r = cur.reg, W = 1280, H = 800, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), acc = colors().accent || '#ffb703';
    const fit = (t, max) => { if (g.measureText(t).width <= max) return t; while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1); return t + '…'; };
    const text = (t, x, y, font, col, max) => { g.font = font; g.fillStyle = col; g.fillText(max ? fit(t, max) : t, x, y); };
    g.fillStyle = '#0d1116'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.05)';
    for (let x = 0; x < W; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = acc;
    for (let x = -40; x < W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x + 80, 40); g.lineTo(x + 40, 40); g.fill(); }
    g.strokeStyle = acc; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4);
    const hd = '"Barlow Condensed", "Arial Narrow", sans-serif', mono = '"JetBrains Mono", monospace';
    text('SOUDHA’26', 70, 150, '800 76px ' + hd, '#f4f1ea');
    text('JNTUK CIVIL  ·  22–23 DEC 2026', 72, 190, '600 22px ' + mono, acc);
    text('PARTICIPANT', 72, 300, '20px ' + mono, '#a9a79f');
    text(r.name.toUpperCase(), 70, 385, '900 92px ' + hd, '#f4f1ea', 780);
    text(r.college, 72, 435, '30px "Space Grotesk", Arial, sans-serif', '#c9c6bd', 780);
    text('REGISTRATION NO.', 72, 520, '20px ' + mono, '#a9a79f');
    text(r.id, 70, 590, '700 66px ' + mono, acc);
    text(r.events.map(e => e.name).join(' · '), 72, 680, '22px ' + mono, '#c9c6bd', 780);
    const s = STAT[r.status];
    g.save(); g.translate(1010, 150); g.rotate(.1); g.strokeStyle = s[2]; g.lineWidth = 5; g.font = '700 34px ' + mono;
    const w = g.measureText(s[0]).width + 40; g.strokeRect(-w / 2, -36, w, 56); g.textAlign = 'center'; g.fillStyle = s[2]; g.fillText(s[0], 0, 4); g.restore();
    const qr = $('#c-qr canvas') || $('#c-qr img');
    g.fillStyle = '#fff'; g.fillRect(900, 330, 300, 300); if (qr) g.drawImage(qr, 915, 345, 270, 270);
    g.textAlign = 'center'; text('SHOW AT GATE', 1050, 670, '18px ' + mono, '#a9a79f');
    const a = document.createElement('a'); a.download = 'soudha26-' + r.id + '.png'; a.href = c.toDataURL('image/png'); a.click();
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden && cur) load(); });
  $('#dl').addEventListener('click', () => cur && png());
  $('#pr').addEventListener('click', () => print());
  $('#cp').addEventListener('click', () => navigator.clipboard && navigator.clipboard.writeText(location.href).then(() => toast('Link copied. Keep it private: anyone with it can open your card.')));
  $('#l-go').addEventListener('click', async () => {
    const er = $('#l-err'); er.classList.add('hidden');
    try { const d = await api('/api/lookup', { id: $('#l-id').value, phone: $('#l-ph').value }); location.href = `ticket.html?id=${encodeURIComponent(d.id)}&t=${encodeURIComponent(d.token)}`; }
    catch (e) { er.textContent = e.message; er.classList.remove('hidden'); }
  });

  if (id && token) load();
  else {
    let t = null; try { t = JSON.parse(store.get('soudhaTicket') || 'null'); } catch (e) {}
    if (t && !q.has('find')) location.replace(`ticket.html?id=${encodeURIComponent(t.id)}&t=${encodeURIComponent(t.token)}`);
    else show('#find');
  }
})();
