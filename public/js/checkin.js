(function () {
  const { $, $$, D, esc, toast, api } = Soudha;
  const store = { get(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }, set(k, v) { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch (e) {} } };
  const want = new URLSearchParams(location.search).get('desk') || '';
  let key = store.get('sdhDeskKey'), desk = store.get('sdhDeskId'), data = null, day = (() => { const n = new Date(); return n.getMonth() === 11 && n.getDate() === 23 ? 2 : 1; })(), stream = null, busy = false;
  const auth = () => ({ authorization: 'Bearer ' + key });
  const msg = (t, cls) => { const m = $('#msg'); m.textContent = t || ''; m.className = 'mb-4 hd text-2xl font-bold ' + (cls || ''); };

  function signOut(keepMsg) {
    stopScan();
    key = ''; desk = ''; data = null; store.set('sdhDeskKey', ''); store.set('sdhDeskId', '');
    $('#app').classList.add('hidden'); $('#login').classList.remove('hidden');
    if (want) history.replaceState(null, '', location.pathname);
  }
  async function call(url, body) {
    try { return await api(url, body, auth()); }
    catch (e) { if (e.status === 401) { signOut(); toast('Please sign in again.'); } throw e; }
  }
  async function load() {
    try { data = await call('/api/desk/list'); if (data.desk !== desk) { desk = data.desk; store.set('sdhDeskId', desk); } render(); }
    catch (e) { toast(e.message); }
  }
  function start() {
    $('#login').classList.add('hidden'); $('#app').classList.remove('hidden');
    $('#dayrow').classList.toggle('hidden', desk !== 'food');
    load(); Soudha.refresh();
  }

  function stats() {
    const s = data.stats, box = (i, v, l) => `<div class="panel corners p-5"><i class="fas ${i} t-accent"></i><div class="hd text-4xl font-extrabold mt-2">${v}</div><div class="mono text-[10px] tracking-widest t-muted">${l}</div></div>`;
    if (data.desk === 'food') return box('fa-utensils', s.served[day] + ' / ' + s.expected[day], 'PLATES SERVED · DAY ' + day) + box('fa-users', data.rows.filter(r => r.days.includes(day)).length, 'BOOKINGS TODAY');
    return box('fa-door-open', s.checked + ' / ' + s.expected, 'PEOPLE CHECKED IN') + box('fa-users', s.registrations, 'REGISTRATIONS') + box('fa-hourglass-half', s.expected - s.checked, 'STILL TO ARRIVE');
  }
  function visible() {
    const t = $('#srch').value.trim().toLowerCase();
    let rows = data.rows;
    if (data.desk === 'food') rows = rows.filter(r => r.days.includes(day));
    if (t) rows = rows.filter(r => [r.id, r.name, r.phone, r.college].concat(r.members.map(m => m.name + ' ' + (m.phone || ''))).join(' ').toLowerCase().includes(t));
    return rows;
  }
  function card(r) {
    const head = `<div class="flex flex-wrap items-start justify-between gap-2"><div><div class="mono text-xs tracking-widest t-accent">${esc(r.id)}</div><div class="hd text-2xl font-bold leading-tight">${esc(r.name)}</div><div class="t-muted text-xs">${esc(r.college)} · ${esc(r.phone)}</div></div></div>`;
    if (data.desk === 'food') {
      const n = +r.served[day] || 0, done = n >= r.foodCount;
      return `<div class="panel p-5" data-id="${esc(r.id)}">${head}<div class="flex items-center gap-3"><button type="button" class="chip" data-serve="-1" aria-label="Undo one plate">−</button><b class="hd text-4xl w-24 text-center ${done ? 'st-ok' : ''}">${n} / ${r.foodCount}</b><button type="button" class="chip on" data-serve="1" ${done ? 'disabled' : ''}>Serve 1</button></div></div>`;
    }
    const all = r.checked.length >= r.members.length;
    return `<div class="panel p-5" data-id="${esc(r.id)}">${head}${r.lunch ? '<span class="pill st-ok mt-2">LUNCH</span>' : ''}<div class="flex flex-wrap gap-2 mt-4">${r.members.map((m, i) => { const on = r.checked.includes(i); return `<button type="button" class="chip ${on ? 'on' : ''}" data-m="${i}" aria-pressed="${on}"><i class="fas ${on ? 'fa-circle-check' : 'fa-circle'} me-1"></i>${esc(m.name)}${m.lead ? ' (leader)' : ''}</button>`; }).join('')}${r.members.length > 1 ? `<button type="button" class="btn-ghost !py-2 !px-4 text-xs" data-m="all" data-on="${all ? '0' : '1'}">${all ? 'Undo all' : 'Check in all'}</button>` : ''}</div></div>`;
  }
  function render() {
    $('#kind').textContent = '// ' + data.kind.toUpperCase() + ' DESK';
    $('#dname').textContent = data.name;
    $$('#dayrow .chip').forEach(b => b.classList.toggle('on', +b.dataset.day === day));
    $('#stats').innerHTML = stats();
    const rows = visible(), shown = rows.slice(0, 40);
    $('#list').innerHTML = shown.map(card).join('') || `<p class="t-muted py-10 text-center">${data.rows.length ? 'No match.' : 'No verified registrations for this desk yet.'}</p>`;
    $('#more').classList.toggle('hidden', rows.length <= 40);
    $('#more').textContent = rows.length > 40 ? 'Showing 40 of ' + rows.length + '. Search to narrow the list.' : '';
  }
  function put(row) { const i = data.rows.findIndex(r => r.id === row.id); if (i >= 0) data.rows[i] = row; }

  async function act(url, body, okText) {
    if (busy) return;
    busy = true;
    try { const j = await call(url, body); put(j.row); msg(okText(j.row), 'st-ok'); render(); }
    catch (e) { msg(e.message, 'st-bad'); }
    busy = false;
  }
  $('#list').addEventListener('click', e => {
    const c = e.target.closest('[data-id]'); if (!c) return;
    const id = c.dataset.id, r = data.rows.find(x => x.id === id);
    const mb = e.target.closest('[data-m]');
    if (mb && r) {
      const idx = mb.dataset.m, on = idx === 'all' ? mb.dataset.on === '1' : !r.checked.includes(+idx);
      return act('/api/desk/mark', { id, idx: idx === 'all' ? 'all' : +idx, on }, x => (on ? 'Checked in: ' : 'Undone: ') + (idx === 'all' ? x.name + ' (team)' : x.members[+idx].name));
    }
    const sb = e.target.closest('[data-serve]');
    if (sb) act('/api/desk/serve', { id, day, delta: +sb.dataset.serve }, x => (+sb.dataset.serve > 0 ? 'Served: ' : 'Undone: ') + x.name + ' · ' + (x.served[day] || 0) + ' / ' + x.foodCount);
  });

  function stopScan() {
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; $('#cam').classList.add('hidden'); $('#scan').innerHTML = '<i class="fas fa-qrcode"></i> Scan QR';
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
        try {
          const codes = await det.detect(v), val = codes[0] && String(codes[0].rawValue || '').trim().toUpperCase();
          if (val && val !== last) {
            last = val; $('#srch').value = val; render(); stopScan();
            const r = data.rows.find(x => x.id === val);
            if (!r) msg('Not on this desk\u2019s list: ' + val, 'st-bad');
            else if (data.desk !== 'food' && r.members.length === 1 && !r.checked.length) act('/api/desk/mark', { id: val, idx: 0, on: true }, x => 'Checked in: ' + x.name);
            else msg('Found: ' + r.name, 'st-ok');
            return;
          }
        } catch (e) {}
        setTimeout(tick, 300);
      })();
    } catch (e) { stopScan(); toast('Camera permission was not granted.'); }
  }

  async function login() {
    const er = $('#lerr'); er.classList.add('hidden');
    try {
      const j = await api('/api/desk/login', { password: $('#pw').value });
      key = j.key; desk = j.desk; store.set('sdhDeskKey', key); store.set('sdhDeskId', desk); $('#pw').value = '';
      location.replace('checkin.html?desk=' + encodeURIComponent(desk));
    } catch (e) { er.textContent = e.message; er.classList.remove('hidden'); }
  }
  $('#lgo').addEventListener('click', login);
  $('#pw').addEventListener('keydown', e => { if (e.key === 'Enter') login(); });
  $('#rf').addEventListener('click', load);
  $('#out').addEventListener('click', async () => { try { await api('/api/desk/logout', {}, auth()); } catch (e) {} signOut(); });
  $('#srch').addEventListener('input', () => data && render());
  $('#dayrow').addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b && data) { day = +b.dataset.day; msg(''); render(); } });
  $('#scan').addEventListener('click', scan);
  setInterval(() => { if (key && data && !document.hidden && !busy) load(); }, 45000);
  if (key && desk && (!want || want === desk)) start();
  else if (key) signOut();
})();
