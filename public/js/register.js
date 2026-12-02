(function () {
  const { $, $$, D, esc, inr, store, toast, api, refresh, find, href, catName, lockScroll, scrollToEl } = Soudha;
  if (location.protocol === 'file:') $('#main').insertAdjacentHTML('afterbegin', '<div class="wrap"><p class="panel p-5 mb-8 err">This page needs the server. Run "node server.js" and open http://localhost:3000/register.html</p></div>');
  const KEY = 'soudhaReg', FEES = D.fees;
  const st = { sel: [], stay: false, food: 0, foodDay: 1, name: '', college: '', phone: '', email: '', year: '', roll: '' };
  try { Object.assign(st, JSON.parse(store.get(KEY) || '{}')); } catch (e) {}
  const sel = new Set((st.sel || []).filter(find));
  let tab = 'all', conf = { upiConfigured: false };
  const q = new URLSearchParams(location.search);
  if (q.has('stay')) st.stay = q.get('stay') === '1';
  if (q.has('food') && ['0', '1', '2'].includes(q.get('food'))) st.food = +q.get('food');
  const picked = find(q.get('pick'));
  if (picked) { sel.add(picked.id); tab = picked.cat; }
  if (location.search) history.replaceState(null, '', location.pathname);

  const save = () => { st.sel = [...sel]; store.set(KEY, JSON.stringify(st)); };
  const calc = () => {
    const picks = Soudha.all.filter(e => sel.has(e.id));
    return { picks, total: FEES.base + picks.reduce((a, e) => a + e.fee, 0) + (st.stay ? FEES.stay : 0) + (st.food ? FEES.food[st.food] : 0) };
  };
  const phone10 = () => String(st.phone || '').replace(/\D/g, '').slice(-10);
  const foodText = () => st.food ? `Food · ${st.food} day${st.food > 1 ? 's' : ''}${st.food === 1 ? ' (' + D.days[st.foodDay - 1] + ')' : ''}` : '';
  const problem = () => {
    if (!sel.size) return ['Pick at least one event or workshop.', '#s2'];
    if (st.name.trim().length < 2) return ['Enter your full name.', '#s4'];
    if (!/^[6-9]\d{9}$/.test(phone10())) return ['Enter a valid 10-digit mobile number.', '#s4'];
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(st.email.trim())) return ['Enter a valid email address.', '#s4'];
    if (st.college.trim().length < 2) return ['Enter your college name.', '#s4'];
    return null;
  };

  function renderTabs() {
    $('#tabs').innerHTML = [['all', 'All'], ['technical', 'Technical'], ['nonTechnical', 'Non-Technical'], ['workshop', 'Workshops']].map(([k, l]) => `<button type="button" class="chip ${tab === k ? 'on' : ''}" data-t="${k}">${l} <span class="opacity-70">${k === 'all' ? Soudha.all.length : Soudha.all.filter(e => e.cat === k).length}</span></button>`).join('');
  }
  function renderPicks() {
    $('#picks').innerHTML = Soudha.all.filter(e => tab === 'all' || e.cat === tab).map(e => `
    <article class="pick panel flex flex-col ${sel.has(e.id) ? 'on' : ''}" data-id="${e.id}" role="checkbox" aria-checked="${sel.has(e.id)}" tabindex="0" data-cursor="PICK">
      <div class="flex items-start gap-4 p-5 flex-1"><div class="pk-ico"><i class="fas ${e.icon}"></i></div>
        <div class="flex-1 min-w-0"><div class="mono text-[10px] tracking-[.25em] t-accent">${catName(e.cat).toUpperCase()}</div><h3 class="hd text-2xl font-bold leading-tight">${esc(e.name)}</h3><p class="text-xs t-muted mt-1">${esc(e.desc)}</p></div>
        <span class="pk-check"><i class="fas fa-check"></i></span></div>
      <div class="flex justify-between items-center border-t bd-line px-5 py-3 mono text-[11px] tracking-widest"><span class="t-muted">${e.fee ? inr(e.fee) + (e.feeNote ? ' · ' + e.feeNote.toUpperCase() : '') : 'INCLUDED IN PASS'}</span><a href="${href(e)}" class="t-accent">DETAILS <i class="fas fa-arrow-right rtl-flip"></i></a></div>
    </article>`).join('');
    refresh();
  }
  function render() {
    const c = calc();
    const rows = [`<li class="sum-row"><span>Soudha Pass</span><b>${inr(FEES.base)}</b></li>`];
    c.picks.forEach(e => rows.push(`<li class="sum-row"><span class="flex items-center gap-2 min-w-0"><button type="button" class="rm" data-rm="${e.id}" aria-label="Remove ${esc(e.name)}"><i class="fas fa-xmark"></i></button><span class="truncate">${esc(e.name)}</span></span><span class="t-muted text-xs">${e.fee ? inr(e.fee) : 'Included'}</span></li>`));
    if (st.stay) rows.push(`<li class="sum-row"><span><i class="fas fa-bed t-accent me-2"></i>Accommodation</span><b>${inr(FEES.stay)}</b></li>`);
    if (st.food) rows.push(`<li class="sum-row"><span><i class="fas fa-utensils t-accent me-2"></i>${foodText()}</span><b>${inr(FEES.food[st.food])}</b></li>`);
    $('#sum-list').innerHTML = rows.join('');
    $('#sum-hint').classList.toggle('hidden', c.picks.length > 0);
    $('#sum-total').textContent = $('#mtotal').textContent = $('#pay-amt').textContent = inr(c.total);
    $('#pick-count').textContent = c.picks.length;
    $('#dayPick').classList.toggle('hidden', st.food !== 1);
    $$('#dayPick .chip').forEach(b => b.classList.toggle('on', +b.dataset.day === st.foodDay));
    const done = [true, sel.size > 0, st.stay || st.food > 0, st.name.trim() && /^[6-9]\d{9}$/.test(phone10()) && st.email.includes('@') && st.college.trim()];
    $$('#stepper .step').forEach((s, i) => s.classList.toggle('done', !!done[i]));
    $$('.pick').forEach(a => { const on = sel.has(a.dataset.id); a.classList.toggle('on', on); a.setAttribute('aria-checked', on); });
    save();
  }
  const toggle = id => { sel.has(id) ? sel.delete(id) : sel.add(id); render(); };

  $('#picks').addEventListener('click', e => { const a = e.target.closest('.pick'); if (a && !e.target.closest('a')) toggle(a.dataset.id); });
  $('#picks').addEventListener('keydown', e => { const a = e.target.closest('.pick'); if (a && e.target === a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(a.dataset.id); } });
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; renderTabs(); renderPicks(); } });
  $('#sum-list').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { sel.delete(b.dataset.rm); render(); } });
  $('#stay').addEventListener('change', e => { st.stay = e.target.checked; render(); });
  $$('input[name=food]').forEach(r => r.addEventListener('change', () => { st.food = +r.value; render(); }));
  $('#dayPick').addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b) { st.foodDay = +b.dataset.day; render(); } });
  $('#clear').addEventListener('click', () => { sel.clear(); st.stay = false; st.food = 0; $('#stay').checked = false; $('input[name=food][value="0"]').checked = true; render(); toast('Selection cleared'); });
  ['name', 'phone', 'email', 'college', 'year', 'roll'].forEach(k => { const el = $('#f-' + k); el.value = st[k] || ''; el.addEventListener('input', () => { st[k] = el.value; render(); }); });
  $$('#stepper .step').forEach(s => s.addEventListener('click', () => scrollToEl(document.getElementById(s.dataset.s))));
  $('#review').addEventListener('click', () => scrollToEl($('#summary')));
  $('#copy').addEventListener('click', () => {
    const c = calc();
    const text = ['SOUDHA’26 - Registration', st.name && 'Name: ' + st.name, st.college && 'College: ' + st.college, st.phone && 'Phone: ' + st.phone, 'Events: ' + (c.picks.map(p => p.name).join(', ') || 'none'), 'Accommodation: ' + (st.stay ? 'Yes' : 'No'), foodText() || 'Food: No', 'Total: ' + inr(c.total)].filter(Boolean).join('\n');
    if (!navigator.clipboard) return toast('Copy is not available in this browser.');
    navigator.clipboard.writeText(text).then(() => toast('Summary copied'), () => toast('Copy failed'));
  });

  const modal = $('#paym'), body = $('#pay-body');
  const perr = m => { $('#pay-err').textContent = m || ''; $('#pay-err').classList.toggle('hidden', !m); };
  const openPay = () => { modal.classList.remove('hidden'); lockScroll(true); };
  const closePay = () => { modal.classList.add('hidden'); lockScroll(false); };
  $('#pay-close').addEventListener('click', closePay);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePay(); });

  function showPay(d) {
    const ticket = `ticket.html?id=${encodeURIComponent(d.id)}&t=${encodeURIComponent(d.token)}`;
    $('#pay-demo').classList.toggle('hidden', !!d.upiId);
    $('#pay-kicker').textContent = 'REGISTRATION ' + d.id;
    body.innerHTML = `
    <div class="grid sm:grid-cols-5 gap-6 mt-4 items-center">
      <div class="sm:col-span-2 text-center"><div id="qr" class="bg-white p-3 inline-block"></div><div class="mono text-[10px] t-muted mt-2 tracking-widest">${d.upiId ? 'SCAN WITH ANY UPI APP' : 'DEMO CODE'}</div></div>
      <div class="sm:col-span-3"><div class="mono text-[10px] tracking-[.3em] t-muted">AMOUNT TO PAY</div><div class="hd text-6xl font-black t-accent leading-none">${inr(d.amount)}</div>
        <div class="mt-3 text-sm break-all"><span class="t-muted">Pay to:</span> <b class="mono">${esc(d.upiId || 'not set')}</b></div>
        <div class="text-sm"><span class="t-muted">Name:</span> ${esc(d.upiName || '')}</div>
        ${d.upi ? `<a href="${esc(d.upi)}" class="btn w-full mt-4 sm:!hidden"><i class="fas fa-mobile-screen"></i> Open UPI app</a>` : ''}</div>
    </div>
    <div class="mt-6 pt-5 border-t bd-line"><label for="utr" class="lbl">AFTER PAYING, ENTER THE 12-DIGIT UTR</label>
      <input id="utr" class="field mono tracking-widest" inputmode="numeric" maxlength="12" placeholder="412345678901" autocomplete="off">
      <button id="utr-go" class="btn w-full mt-4" type="button">I have paid, generate my ID card <i class="fas fa-id-card"></i></button>
      <a href="${ticket}" class="block text-center text-xs t-muted mt-3 underline">Pay later, open my ID card</a></div>`;
    Soudha.qr($('#qr'), d.upi || 'Soudha26 demo ' + d.id, 168, d.upiId ? 'Pay to ' + d.upiId : 'Demo mode');
    $('#utr').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, ''); });
    $('#utr-go').addEventListener('click', async () => {
      const utr = $('#utr').value, b = $('#utr-go');
      perr('');
      if (utr.length !== 12) return perr('UTR must be exactly 12 digits.');
      b.disabled = true;
      try { await api('/api/pay', { id: d.id, token: d.token, utr }); location.href = ticket; }
      catch (e) { perr(e.message); b.disabled = false; }
    });
  }

  $('#pay').addEventListener('click', async () => {
    const p = problem();
    if (p) { toast(p[0]); scrollToEl($(p[1])); return; }
    perr(''); $('#pay-demo').classList.add('hidden'); openPay();
    body.innerHTML = '<div class="py-12 text-center t-muted"><i class="fas fa-circle-notch fa-spin text-3xl t-accent mb-3"></i><div>Creating your registration…</div></div>';
    $('#pay').disabled = true;
    try {
      const d = await api('/api/register', { name: st.name, phone: phone10(), email: st.email.trim(), college: st.college, year: st.year, roll: st.roll, events: [...sel], stay: st.stay, food: st.food, foodDay: st.foodDay });
      store.set('soudhaTicket', JSON.stringify({ id: d.id, token: d.token }));
      showPay(d); renderHave();
    } catch (e) {
      body.innerHTML = `<div class="py-6 text-center"><i class="fas fa-circle-exclamation text-3xl t-accent mb-3"></i><p class="mb-5">${esc(e.message)}</p><a href="ticket.html?find=1" class="btn-ghost">Find my ID card</a></div>`;
    }
    $('#pay').disabled = false;
  });

  function renderHave() {
    let t = null; try { t = JSON.parse(store.get('soudhaTicket') || 'null'); } catch (e) {}
    $('#have').classList.toggle('hidden', !t);
    if (t) { $('#have-id').textContent = t.id; $('#have-link').href = `ticket.html?id=${encodeURIComponent(t.id)}&t=${encodeURIComponent(t.token)}`; }
  }

  $('#pass-fee').textContent = inr(FEES.base);
  $('#stay-fee').textContent = inr(FEES.stay);
  $('#food1-fee').textContent = inr(FEES.food[1]);
  $('#food2-fee').textContent = inr(FEES.food[2]);
  $('#help-name').textContent = D.help.name;
  $('#help-call').href = 'tel:+91' + D.help.phone;
  $('#stay').checked = !!st.stay;
  const radio = $(`input[name=food][value="${st.food}"]`); if (radio) radio.checked = true;
  renderTabs(); renderPicks(); render(); renderHave();
  if (picked) { toast(picked.name + ' added to your registration'); setTimeout(() => scrollToEl($('#s2')), 500); }
})();
