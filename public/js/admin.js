(function () {
  const { $, $$, D, base, esc, inr, toast, api, find, all, refresh: fx, lockScroll } = Soudha;
  if (location.protocol === 'file:') $('#main').insertAdjacentHTML('afterbegin', '<div class="wrap"><p class="panel p-5 mb-8 err">This page needs the server. Run "node server.js" and open http://localhost:3000/admin.html</p></div>');
  const session = { get() { try { return sessionStorage.getItem('sdhAdmin') || ''; } catch (e) { return ''; } }, set(v) { try { v ? sessionStorage.setItem('sdhAdmin', v) : sessionStorage.removeItem('sdhAdmin'); } catch (e) {} } };
  let key = session.get(), data = null, filter = 'ALL', sort = 'new', stream = null, openId = null;
  const auth = () => ({ authorization: 'Bearer ' + key });
  const LABEL = { AWAITING_PAYMENT: ['UNPAID', 'st-pay'], PAYMENT_SUBMITTED: ['TO VERIFY', 'st-wait'], VERIFIED: ['VERIFIED', 'st-ok'], REJECTED: ['REJECTED', 'st-bad'] };
  const when = d => d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : '—';
  const pill = s => `<span class="pill ${LABEL[s][1]}">${LABEL[s][0]}</span>`;
  const names = r => r.events.map(e => e.name).join(', ');

  function signOut() {
    stopScan(); closeDrawer();
    key = ''; data = null; session.set('');
    $('#app').classList.add('hidden'); $('#login').classList.remove('hidden');
  }
  async function call(url, body) {
    try { return await api(url, body, auth()); }
    catch (e) { if (e.status === 401) signOut(); throw e; }
  }
  async function load() {
    try { data = await call('/api/admin/list'); render(); }
    catch (e) { toast(e.message); }
  }
  function start() { $('#login').classList.add('hidden'); $('#app').classList.remove('hidden'); load(); fx(); }

  function visible() {
    const t = $('#srch').value.trim().toLowerCase(), ev = $('#ev-filter').value;
    const rows = data.rows.filter(r => (filter === 'ALL' || r.status === filter) && (!ev || r.events.some(e => e.id === ev)) && (!t || [r.id, r.name, r.phone, r.email, r.college, r.utr].join(' ').toLowerCase().includes(t)));
    if (sort === 'name') rows.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'amount') rows.sort((a, b) => b.amount - a.amount);
    if (sort === 'old') rows.reverse();
    return rows;
  }
  const actions = r => `${r.status !== 'VERIFIED' ? `<button class="sb" data-a="VERIFIED" data-id="${esc(r.id)}">Verify</button>` : ''}${r.status !== 'REJECTED' ? `<button class="sb" data-a="REJECTED" data-id="${esc(r.id)}">Reject</button>` : ''}${r.status !== 'AWAITING_PAYMENT' ? `<button class="sb" data-a="AWAITING_PAYMENT" data-id="${esc(r.id)}">Unpaid</button>` : ''}<button class="sb" data-open="${esc(r.id)}">Details</button>`;

  function render() {
    const s = data.stats;
    $('#stats').innerHTML = [['fa-users', 'REGISTRATIONS', s.total], ['fa-circle-check', 'VERIFIED', s.verified], ['fa-hourglass-half', 'TO VERIFY', s.submitted], ['fa-wallet', 'UNPAID', s.awaiting], ['fa-door-open', 'CHECKED IN', s.checkedIn], ['fa-indian-rupee-sign', 'REVENUE', inr(s.revenue)], ['fa-clock', 'PENDING AMOUNT', inr(s.pending)], ['fa-ban', 'REJECTED', s.rejected]]
      .map(x => `<div class="panel corners p-5"><i class="fas ${x[0]} t-accent"></i><div class="hd text-4xl font-extrabold mt-2">${x[2]}</div><div class="mono text-[10px] tracking-widest t-muted">${x[1]}</div></div>`).join('');
    const live = data.rows.filter(r => r.status === 'VERIFIED' || r.status === 'PAYMENT_SUBMITTED');
    const counts = all.map(e => [e.name, live.filter(r => r.events.some(x => x.id === e.id)).length]);
    const max = Math.max(1, ...counts.map(c => c[1]));
    $('#per-event').innerHTML = counts.map(c => `<div><div class="flex justify-between text-sm mb-1"><span>${esc(c[0])}</span><b class="t-accent">${c[1]}</b></div><div class="meter"><i style="width:${c[1] / max * 100}%"></i></div></div>`).join('');
    $('#logistics').innerHTML = [['Accommodation', s.stay], ['Food ' + D.days[0] + ' only', s.food1], ['Food ' + D.days[1] + ' only', s.food2], ['Food both days', s.foodBoth]].map(x => `<div class="flex justify-between border-b bd-line pb-2"><span class="t-muted">${x[0]}</span><b class="t-accent">${x[1]}</b></div>`).join('');
    $$('#flt [data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === filter));
    const rows = visible();
    $('#count').textContent = rows.length + ' of ' + data.rows.length;
    $('#tb').innerHTML = rows.map(r => `<tr>
      <td class="mono whitespace-nowrap">${esc(r.id)}${r.checkedIn ? ' <i class="fas fa-door-open t-accent" title="Checked in"></i>' : ''}</td>
      <td>${pill(r.status)}${r.note ? `<div class="t-muted text-xs mt-1 max-w-[180px]">${esc(r.note)}</div>` : ''}</td>
      <td class="font-semibold">${esc(r.name)}<div class="t-muted text-xs font-normal">${esc(r.college)}</div></td>
      <td class="whitespace-nowrap">${esc(r.phone)}<div class="t-muted text-xs">${esc(r.email)}</div></td>
      <td class="text-xs min-w-[180px]">${esc(names(r))}</td>
      <td class="font-bold">${inr(r.amount)}</td>
      <td class="mono">${esc(r.utr || '—')}</td>
      <td class="text-xs t-muted whitespace-nowrap">${when(r.createdAt)}</td>
      <td class="min-w-[200px]">${actions(r)}</td></tr>`).join('') || '<tr><td colspan="9" class="t-muted text-center py-12">Nothing here yet</td></tr>';
    if (openId) drawDrawer();
  }

  function drawDrawer() {
    const r = data.rows.find(x => x.id === openId);
    if (!r) return closeDrawer();
    $('#d-body').innerHTML = `<div class="mono text-xs tracking-widest t-accent">${esc(r.id)}</div><h3 class="hd text-4xl font-extrabold mb-3">${esc(r.name)}</h3>${pill(r.status)}
      <div class="space-y-2 text-sm my-5">${[['College', r.college], ['Year / Branch', r.year || '—'], ['Roll', r.roll || '—'], ['Phone', r.phone], ['Email', r.email], ['Events', names(r)], ['Stay', r.stay ? 'Yes' : 'No'], ['Food', r.food ? (r.food === 2 ? 'Both days' : D.days[r.foodDay - 1]) : 'No'], ['Amount', inr(r.amount)], ['UTR', r.utr || '—'], ['Registered', when(r.createdAt)], ['Paid', when(r.paidAt)], ['Verified', when(r.verifiedAt)], ['Checked in', when(r.checkedInAt)], ['Note', r.note || '—']]
        .map(x => `<div class="flex justify-between gap-4 border-b bd-line pb-2"><span class="t-muted">${x[0]}</span><span class="text-end break-all">${esc(x[1])}</span></div>`).join('')}</div>
      <div class="flex flex-wrap">${r.status !== 'VERIFIED' ? `<button class="sb" data-a="VERIFIED" data-id="${esc(r.id)}">Verify</button>` : ''}${r.status !== 'REJECTED' ? `<button class="sb" data-a="REJECTED" data-id="${esc(r.id)}">Reject</button>` : ''}${r.status !== 'AWAITING_PAYMENT' ? `<button class="sb" data-a="AWAITING_PAYMENT" data-id="${esc(r.id)}">Mark unpaid</button>` : ''}
      <a class="sb" href="${base}ticket.html?id=${encodeURIComponent(r.id)}&t=${encodeURIComponent(r.token)}" target="_blank" rel="noopener">ID card</a>
      <a class="sb" href="https://wa.me/91${esc(r.phone)}?text=${encodeURIComponent('Soudha’26: regarding your registration ' + r.id)}" target="_blank" rel="noopener">WhatsApp</a></div>`;
  }
  function openDrawer(id) { openId = id; drawDrawer(); $('#drawer').classList.remove('hidden'); lockScroll(true); }
  function closeDrawer() { openId = null; $('#drawer').classList.add('hidden'); lockScroll(false); }

  async function onAction(e) {
    const o = e.target.closest('[data-open]');
    if (o) return openDrawer(o.dataset.open);
    const b = e.target.closest('[data-a]');
    if (!b) return;
    let note = '';
    if (b.dataset.a === 'REJECTED') {
      note = prompt('Reason for rejecting ' + b.dataset.id + ' (shown to the participant)', 'Payment not found for this UTR.');
      if (note === null) return;
    }
    if (b.dataset.a === 'AWAITING_PAYMENT') {
      note = prompt('Mark ' + b.dataset.id + ' as unpaid. Note shown to the participant:', 'Payment not received.');
      if (note === null) return;
    }
    try { await call('/api/admin/status', { id: b.dataset.id, status: b.dataset.a, note }); toast(b.dataset.id + ' updated'); await load(); }
    catch (er) { toast(er.message); }
  }

  async function checkin(value) {
    const id = String(value || $('#ci').value).trim(), out = $('#ci-res');
    if (!id) return;
    try {
      const j = await call('/api/admin/checkin', { id });
      out.className = 'mt-3 hd text-2xl font-bold ' + (j.already ? 'st-wait' : 'st-ok');
      out.textContent = (j.already ? 'Already checked in: ' : 'Welcome: ') + j.reg.name + ' · ' + j.reg.college;
      $('#ci').value = '';
      load();
    } catch (e) { out.className = 'mt-3 hd text-2xl font-bold st-bad'; out.textContent = e.message; }
  }

  function stopScan() {
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null;
    $('#cam').classList.add('hidden');
    $('#scan').innerHTML = '<i class="fas fa-qrcode"></i> Scan QR';
  }
  async function scan() {
    if (stream) return stopScan();
    if (!('BarcodeDetector' in window) || !navigator.mediaDevices) return toast('Camera scanning is not supported here. Use Chrome on Android, or type the number.');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const v = $('#cam'); v.srcObject = stream; v.classList.remove('hidden'); await v.play();
      $('#scan').innerHTML = '<i class="fas fa-stop"></i> Stop';
      const det = new BarcodeDetector({ formats: ['qr_code'] });
      let last = '';
      (async function tick() {
        if (!stream) return;
        try { const codes = await det.detect(v); const val = codes[0] && codes[0].rawValue; if (val && val !== last) { last = val; await checkin(val); setTimeout(() => { last = ''; }, 4000); } } catch (e) {}
        setTimeout(tick, 300);
      })();
    } catch (e) { stopScan(); toast('Camera permission was not granted.'); }
  }

  async function login() {
    const er = $('#lerr'); er.classList.add('hidden');
    try { const j = await api('/api/admin/login', { password: $('#pw').value }); key = j.key; session.set(key); $('#pw').value = ''; start(); }
    catch (e) { er.textContent = e.message; er.classList.remove('hidden'); }
  }

  $('#ev-filter').innerHTML = '<option value="">All events and workshops</option>' + all.map(e => `<option value="${e.id}">${esc(e.name)}</option>`).join('');
  $('#lgo').addEventListener('click', login);
  $('#pw').addEventListener('keydown', e => { if (e.key === 'Enter') login(); });
  $('#rf').addEventListener('click', load);
  $('#out').addEventListener('click', async () => { try { await api('/api/admin/logout', {}, auth()); } catch (e) {} signOut(); });
  $('#srch').addEventListener('input', () => data && render());
  $('#ev-filter').addEventListener('change', () => data && render());
  $('#sort').addEventListener('change', e => { sort = e.target.value; if (data) render(); });
  $('#flt').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && data) { filter = b.dataset.f; render(); } });
  $('#tb').addEventListener('click', onAction);
  $('#d-body').addEventListener('click', onAction);
  $('#d-close').addEventListener('click', closeDrawer);
  $('#drawer').addEventListener('click', e => { if (e.target.id === 'drawer') closeDrawer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
  $('#cig').addEventListener('click', () => checkin());
  $('#ci').addEventListener('keydown', e => { if (e.key === 'Enter') checkin(); });
  $('#scan').addEventListener('click', scan);
  $('#csv').addEventListener('click', async () => {
    const ev = $('#ev-filter').value;
    const r = await fetch('/api/admin/export.csv?event=' + encodeURIComponent(ev), { headers: auth() }).catch(() => null);
    if (!r || !r.ok) return toast('Export failed. Sign in again.');
    const a = document.createElement('a'), url = URL.createObjectURL(await r.blob());
    a.href = url; a.download = 'soudha26-' + (ev || 'all') + '.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  setInterval(() => { if (key && !document.hidden) load(); }, 30000);
  if (key) start();
})();
