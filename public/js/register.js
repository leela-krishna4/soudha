(function () {
  const { $, $$, D, esc, inr, store, toast, api, refresh, find, href, catName, lockScroll, scrollToEl } = Soudha;
  if (location.protocol === 'file:') $('#main').insertAdjacentHTML('afterbegin', '<div class="wrap"><p class="panel p-5 mb-8 err">This page needs the server. Run "node server.js" and open http://localhost:3000/register.html</p></div>');
  const KEY = 'soudhaReg', FEES = D.fees;
  const st = { sel: [], stay: 0, food: 0, foodCount: 1, teams: {}, foodDay: 1, name: '', college: '', phone: '', email: '', year: '', roll: '' };
  try { Object.assign(st, JSON.parse(store.get(KEY) || '{}')); } catch (e) {}
  st.stay = st.stay === true ? 1 : Math.max(0, Math.round(+st.stay) || 0);
  st.foodCount = Math.max(1, Math.round(+st.foodCount) || 1);
  if (!st.teams || typeof st.teams !== 'object') st.teams = {};
  const sel = new Set((st.sel || []).filter(find));
  let tab = 'all', conf = { upiConfigured: false };
  const q = new URLSearchParams(location.search);
  if (q.has('stay')) st.stay = q.get('stay') === '1' ? 1 : 0;
  if (q.has('food') && ['0', '1', '2'].includes(q.get('food'))) st.food = +q.get('food');
  const picked = find(q.get('pick'));
  if (picked) { sel.add(picked.id); tab = picked.cat; }
  if (location.search) history.replaceState(null, '', location.pathname);

  const save = () => { st.sel = [...sel]; st.noLunch = [...noL]; store.set(KEY, JSON.stringify(st)); };
  const noL = new Set(st.noLunch || []);
  const pr = e => e.feeLunch ? (noL.has(e.id) ? e.fee : e.feeLunch) : (e.fee || 0) * (e.perHead ? e.size : 1);
  const teamEvents = () => Soudha.all.filter(e => sel.has(e.id) && e.size > 1);
  const mem = (id, i) => { const t = st.teams[id] || (st.teams[id] = []); return t[i] || (t[i] = { name: '', phone: '' }); };
  const people = () => {
    const seen = new Set([st.name.trim().toLowerCase()]);
    teamEvents().forEach(e => { for (let i = 0; i < e.size - 1; i++) { const n = mem(e.id, i).name.trim().toLowerCase(); if (n) seen.add(n); } });
    return Math.max(1, Math.min(FEES.maxPeople || 10, seen.size));
  };
  const clampCounts = () => { const m = people(); st.stay = Math.max(0, Math.min(st.stay, m)); st.foodCount = Math.max(1, Math.min(st.foodCount, m)); return m; };
  const calc = () => {
    const picks = Soudha.all.filter(e => sel.has(e.id));
    return { picks, total: FEES.base + picks.reduce((a, e) => a + pr(e), 0) + st.stay * FEES.stay + (st.food ? st.foodCount * FEES.food[st.food] : 0) };
  };
  const phone10 = () => String(st.phone || '').replace(/\D/g, '').slice(-10);
  const foodText = () => st.food ? `Food · ${st.foodCount} ${st.foodCount > 1 ? 'people' : 'person'} · ${st.food} day${st.food > 1 ? 's' : ''}${st.food === 1 ? ' (' + D.days[st.foodDay - 1] + ')' : ''}` : '';
  const problem = () => {
    if (!sel.size) return ['Pick at least one event or workshop.', '#s2'];
    if (st.name.trim().length < 2) return ['Enter your full name.', '#s4'];
    if (!/^[6-9]\d{9}$/.test(phone10())) return ['Enter a valid 10-digit mobile number.', '#s4'];
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(st.email.trim())) return ['Enter a valid email address.', '#s4'];
    if (st.college.trim().length < 2) return ['Enter your college name.', '#s4'];
    for (const e of teamEvents()) for (let i = 0; i < e.size - 1; i++) {
      const m = mem(e.id, i);
      if (m.name.trim().length < 2) return [e.name + ': enter the name of team member ' + (i + 2) + '.', '#s2b'];
      if (m.phone.trim() && !/^[6-9]\d{9}$/.test(m.phone.replace(/\D/g, '').slice(-10))) return [e.name + ': team member ' + (i + 2) + ' phone number is not valid.', '#s2b'];
    }
    for (const e of teamEvents()) {
      const names = Array.from({ length: e.size - 1 }, (_, i) => mem(e.id, i).name.trim().toLowerCase());
      if (new Set(names).size !== names.length || names.includes(st.name.trim().toLowerCase())) return [e.name + ': each team member needs a different name.', '#s2b'];
    }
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
      ${e.feeLunch && sel.has(e.id) ? `<div class="flex gap-2 border-t bd-line px-5 py-3" data-lunchbox><button type="button" class="chip ${noL.has(e.id) ? '' : 'on'}" data-lunch="${e.id}" data-v="1">With lunch ${inr(e.feeLunch)}</button><button type="button" class="chip ${noL.has(e.id) ? 'on' : ''}" data-lunch="${e.id}" data-v="0">Without lunch ${inr(e.fee)}</button></div>` : ''}
      <div class="flex justify-between items-center border-t bd-line px-5 py-3 mono text-[11px] tracking-widest"><span class="t-muted">${e.feeLunch ? 'LUNCH ' + inr(e.feeLunch) + ' · NO LUNCH ' + inr(e.fee) : e.fee ? inr(e.fee) + (e.feeNote ? ' · ' + e.feeNote.toUpperCase() : '') : 'FREE'}</span><a href="${href(e)}" class="t-accent">DETAILS <i class="fas fa-arrow-right rtl-flip"></i></a></div>
    </article>`).join('');
    refresh();
  }
  function render() {
    const maxP = clampCounts();
    const c = calc();
    const rows = [`<li class="sum-row"><span>Entry</span><b>Free</b></li>`];
    c.picks.forEach(e => rows.push(`<li class="sum-row"><span class="flex items-center gap-2 min-w-0"><button type="button" class="rm" data-rm="${e.id}" aria-label="Remove ${esc(e.name)}"><i class="fas fa-xmark"></i></button><span class="truncate">${esc(e.name)}${e.feeLunch ? (noL.has(e.id) ? ' · no lunch' : ' · lunch') : ''}${e.perHead ? ' · ' + e.size + ' members' : e.size > 1 ? ' · team of ' + e.size : ''}</span></span><span class="t-muted text-xs">${pr(e) ? inr(pr(e)) : 'Free'}</span></li>`));
    if (st.stay) rows.push(`<li class="sum-row"><span><i class="fas fa-bed t-accent me-2"></i>Accommodation × ${st.stay}</span><b>${inr(FEES.stay * st.stay)}</b></li>`);
    if (st.food) rows.push(`<li class="sum-row"><span><i class="fas fa-utensils t-accent me-2"></i>${foodText()}</span><b>${inr(FEES.food[st.food] * st.foodCount)}</b></li>`);
    $('#sum-list').innerHTML = rows.join('');
    $('#sum-hint').classList.toggle('hidden', c.picks.length > 0);
    $('#pay').innerHTML = c.total ? '<i class="fas fa-bolt"></i> Pay <span id="pay-amt">' + inr(c.total) + '</span> with UPI' : '<i class="fas fa-id-card"></i> Get my free ID card';
    $('#sum-total').textContent = $('#mtotal').textContent = inr(c.total);
    $('#pick-count').textContent = c.picks.length;
    $('#dayPick').classList.toggle('hidden', st.food !== 1);
    $('#foodN-wrap').classList.toggle('hidden', !st.food);
    $('#stayN').textContent = st.stay; $('#foodN').textContent = st.foodCount;
    $('#stay-max').textContent = maxP > 1 ? 'Up to ' + maxP + ' people (you and your team members). Add team members above to raise this.' : 'For you. Add team members above if more people are staying.';
    $('#food-max').textContent = maxP > 1 ? 'Up to ' + maxP + ' people.' : 'For you.';
    $('#stay-line').textContent = st.stay ? inr(st.stay * FEES.stay) : '₹0';
    $('#foodN-fee').textContent = st.food ? inr(st.foodCount * FEES.food[st.food]) : '₹0';
    $$('#dayPick .chip').forEach(b => b.classList.toggle('on', +b.dataset.day === st.foodDay));
    const done = [true, sel.size > 0, st.stay > 0 || st.food > 0, st.name.trim() && /^[6-9]\d{9}$/.test(phone10()) && st.email.includes('@') && st.college.trim()];
    $$('#stepper .step').forEach((s, i) => s.classList.toggle('done', !!done[i]));
    $$('.pick').forEach(a => { const on = sel.has(a.dataset.id); a.classList.toggle('on', on); a.setAttribute('aria-checked', on); });
    save();
  }
  function renderTeams() {
    const list = teamEvents();
    $('#teams-wrap').classList.toggle('hidden', !list.length);
    $('#teams').innerHTML = list.map(e => `<div class="panel p-5" data-team="${e.id}"><div class="flex items-center justify-between flex-wrap gap-2 mb-1"><h3 class="hd text-2xl font-bold">${esc(e.name)}</h3><span class="mono text-[10px] tracking-widest t-accent">TEAM OF ${e.size}</span></div><p class="text-xs t-muted mb-4">${e.perHead ? 'The fee is charged for each member (' + inr(e.fee) + ' × ' + e.size + ').' : 'One fee for the whole team.'} You are member 1. Enter the other ${e.size - 1}.</p><div class="grid gap-3">${Array.from({ length: e.size - 1 }, (_, i) => `<div class="grid sm:grid-cols-2 gap-3"><div><label class="lbl">MEMBER ${i + 2} NAME *</label><input class="field" data-tm="${e.id}" data-i="${i}" data-k="name" maxlength="60" autocomplete="off" value="${esc(mem(e.id, i).name)}" placeholder="Full name"></div><div><label class="lbl">PHONE (OPTIONAL)</label><input class="field" inputmode="tel" data-tm="${e.id}" data-i="${i}" data-k="phone" maxlength="14" autocomplete="off" value="${esc(mem(e.id, i).phone)}" placeholder="10-digit mobile"></div></div>`).join('')}</div></div>`).join('');
  }
  const toggle = id => { sel.has(id) ? sel.delete(id) : sel.add(id); renderTeams(); render(); };
  $('#teams').addEventListener('input', e => { const el = e.target.closest('[data-tm]'); if (!el) return; mem(el.dataset.tm, +el.dataset.i)[el.dataset.k] = el.value; render(); });
  const step = (k, d, lo) => { st[k] = Math.max(lo, st[k] + d); render(); };
  $('#stay-minus').addEventListener('click', () => step('stay', -1, 0));
  $('#stay-plus').addEventListener('click', () => { if (st.stay >= clampCounts()) return toast('Add team members above to book more places.'); step('stay', 1, 0); });
  $('#food-minus').addEventListener('click', () => step('foodCount', -1, 1));
  $('#food-plus').addEventListener('click', () => { if (st.foodCount >= clampCounts()) return toast('Add team members above to book more plates.'); step('foodCount', 1, 1); });

  $('#picks').addEventListener('click', e => {
    const lb = e.target.closest('[data-lunch]');
    if (lb) { lb.dataset.v === '1' ? noL.delete(lb.dataset.lunch) : noL.add(lb.dataset.lunch); renderPicks(); render(); return; }
    const a = e.target.closest('.pick'); if (a && !e.target.closest('a')) toggle(a.dataset.id); });
  $('#picks').addEventListener('keydown', e => { const a = e.target.closest('.pick'); if (a && e.target === a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(a.dataset.id); } });
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; renderTabs(); renderPicks(); } });
  $('#sum-list').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { sel.delete(b.dataset.rm); renderTeams(); render(); } });
  $$('input[name=food]').forEach(r => r.addEventListener('change', () => { st.food = +r.value; render(); }));
  $('#dayPick').addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b) { st.foodDay = +b.dataset.day; render(); } });
  $('#clear').addEventListener('click', () => { sel.clear(); st.stay = 0; st.food = 0; st.foodCount = 1; st.teams = {}; renderTeams(); $('input[name=food][value="0"]').checked = true; render(); toast('Selection cleared'); });
  ['name', 'phone', 'email', 'college', 'year', 'roll'].forEach(k => { const el = $('#f-' + k); el.value = st[k] || ''; el.addEventListener('input', () => { st[k] = el.value; render(); }); });
  $$('#stepper .step').forEach(s => s.addEventListener('click', () => scrollToEl(document.getElementById(s.dataset.s))));
  $('#review').addEventListener('click', () => scrollToEl($('#summary')));
  $('#copy').addEventListener('click', () => {
    const c = calc();
    const text = ['SOUDHA’26 - Registration', st.name && 'Name: ' + st.name, st.college && 'College: ' + st.college, st.phone && 'Phone: ' + st.phone, 'Events: ' + (c.picks.map(p => p.name).join(', ') || 'none'), 'Accommodation: ' + (st.stay ? st.stay + (st.stay > 1 ? ' people' : ' person') : 'No'), foodText() || 'Food: No', 'Total: ' + inr(c.total)].filter(Boolean).join('\n');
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
      <div class="sm:col-span-2 text-center"><div class="bg-white p-3 inline-block"><img id="qr-img" src="assets/upi-qr.png" alt="UPI QR code" width="168" height="168" style="width:168px;height:168px;object-fit:contain"><div id="qr" class="hidden"></div></div><div class="mono text-[10px] t-muted mt-2 tracking-widest">${d.upiId ? 'SCAN WITH ANY UPI APP' : 'DEMO CODE'}</div></div>
      <div class="sm:col-span-3"><div class="mono text-[10px] tracking-[.3em] t-muted">AMOUNT TO PAY</div><div class="hd text-6xl font-black t-accent leading-none">${inr(d.amount)}</div>
        <div class="mt-3 text-sm break-all"><span class="t-muted">Pay to:</span> <b class="mono">${esc(d.upiId || 'not set')}</b></div>
        <div class="text-sm"><span class="t-muted">Name:</span> ${esc(d.upiName || '')}</div>
        ${d.upi ? `<a href="${esc(d.upi)}" class="btn w-full mt-4 sm:!hidden"><i class="fas fa-mobile-screen"></i> Open UPI app</a>` : ''}</div>
    </div>
    <div class="mt-6 pt-5 border-t bd-line"><label for="utr" class="lbl">AFTER PAYING, ENTER THE 12-DIGIT UTR</label>
      <input id="utr" class="field mono tracking-widest" inputmode="numeric" maxlength="12" placeholder="412345678901" autocomplete="off">
      <button id="utr-go" class="btn w-full mt-4" type="button">I have paid, generate my ID card <i class="fas fa-id-card"></i></button>
      <a href="${ticket}" class="block text-center text-xs t-muted mt-3 underline">Pay later, open my ID card</a></div>`;
    const qrBox = $('#qr');
    $('#qr-img').addEventListener('error', e => { e.target.remove(); qrBox.classList.remove('hidden'); Soudha.qr(qrBox, d.upi || 'Soudha26 demo ' + d.id, 168, d.upiId ? 'Pay to ' + d.upiId : 'Demo mode'); });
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
      const d = await api('/api/register', { name: st.name, phone: phone10(), email: st.email.trim(), college: st.college, year: st.year, roll: st.roll, events: [...sel], lunch: [...sel].filter(id => { const it = find(id); return it && it.feeLunch && !noL.has(id); }), stay: st.stay, food: st.food, foodCount: st.food ? st.foodCount : 0, foodDay: st.foodDay, teams: Object.fromEntries(teamEvents().map(e => [e.id, Array.from({ length: e.size - 1 }, (_, i) => ({ name: mem(e.id, i).name, phone: mem(e.id, i).phone.replace(/\D/g, '').slice(-10) }))])) });
      store.set('soudhaTicket', JSON.stringify({ id: d.id, token: d.token }));
      if (d.amount === 0) { location.href = `ticket.html?id=${encodeURIComponent(d.id)}&t=${encodeURIComponent(d.token)}`; return; }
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

  $('#stay-fee').textContent = inr(FEES.stay);
  $('#food1-fee').textContent = inr(FEES.food[1]);
  $('#food2-fee').textContent = inr(FEES.food[2]);
  $('#help-name').textContent = D.help.name;
  $('#help-call').href = 'tel:+91' + D.help.phone;
  const radio = $(`input[name=food][value="${st.food}"]`); if (radio) radio.checked = true;
  renderTabs(); renderPicks(); renderTeams(); render(); renderHave();
  if (picked) { toast(picked.name + ' added to your registration'); setTimeout(() => scrollToEl($('#s2')), 500); }
  if (location.protocol !== 'file:') fetch('/api/config').then(r => r.ok ? r.json() : { open: false }).then(c => {
    if (c && c.open !== false) return;
    $('#main').innerHTML = '<div class="wrap"><p class="kicker mb-4">// REGISTRATION · SOUDHA’26</p><h1 class="hd font-black title">Register</h1><div class="panel corners p-8 mt-10 max-w-2xl"><i class="fas fa-hourglass-half text-3xl t-accent mb-4"></i><h2 class="hd text-4xl font-bold mb-3">Registrations will open soon</h2><p class="t-muted leading-relaxed">We are getting everything ready. Please check back in a few days, and follow our Instagram page for the announcement.</p><div class="flex flex-wrap gap-4 mt-6"><a class="btn" href="index.html">Back to home <i class="fas fa-arrow-right rtl-flip"></i></a><a class="btn btn-ghost" href="https://www.instagram.com/soudhajntuk" target="_blank" rel="noopener">Instagram</a></div></div></div>';
  }).catch(() => {});
})();
