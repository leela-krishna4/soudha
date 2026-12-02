(function () {
  const { $, D, base, pad, esc, inr, find, href, catName, refresh } = Soudha;
  const e = find(document.body.dataset.id);
  if (!e) return;
  const isWs = e.cat === 'workshop', list = isWs ? D.workshops : D.events, i = list.indexOf(e);
  const prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
  const fact = (icon, label, value) => `<div class="panel p-5 reveal"><i class="fas ${icon} t-accent mb-3"></i><div class="hd text-2xl font-bold leading-tight">${esc(value)}</div><div class="mono text-[10px] tracking-widest t-muted mt-1">${label}</div></div>`;
  const rows = items => items.map((t, k) => `<li class="flex gap-4 border-b bd-line pb-3"><span class="mono text-xs t-accent pt-1">${pad(k + 1)}</span><span>${esc(t)}</span></li>`).join('');
  const people = e.coords || (isWs ? [D.help] : D.contacts.slice(0, 3));
  const prizeBox = e.first ? `<ul class="space-y-4">${[['1ST PRIZE', e.first], ['2ND PRIZE', e.second]].filter(p => p[1]).map(p => `<li class="border-b bd-line pb-3"><div class="mono text-[10px] tracking-widest t-accent">${p[0]}</div><div class="hd text-2xl font-bold leading-tight">${esc(p[1])}</div></li>`).join('')}</ul>` : `<p class="t-muted">${esc(e.prizes || (isWs ? 'All participants receive certificates.' : 'All participants receive certificates and winners receive prizes.'))}</p>`;
  let n = 0;
  const letters = s => s.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="ch" style="animation-delay:${(.15 + n++ * .045).toFixed(3)}s">${esc(c)}</span>`).join('')}</span>`).join(' ');
  $('#view').innerHTML = `
  <div class="wrap">
    <nav class="mono text-[11px] tracking-widest t-muted flex flex-wrap gap-2 mb-8" aria-label="Breadcrumb"><a href="${base}index.html">HOME</a><span class="t-accent">//</span><a href="${base}index.html#${isWs ? 'workshops' : 'events'}">${isWs ? 'WORKSHOPS' : 'EVENTS'}</a><span class="t-accent">//</span><span>${esc(e.name.toUpperCase())}</span></nav>
    <div class="grid lg:grid-cols-12 gap-8 items-end">
      <div class="lg:col-span-8">
        <p class="kicker mb-4">// ${isWs ? 'WORKSHOP' : catName(e.cat) + ' EVENT'} ${pad(i + 1)}</p>
        <h1 class="hd font-black title" aria-label="${esc(e.name)}">${letters(e.name)}</h1>
        <p class="hd text-2xl md:text-3xl font-bold t-accent mt-4 fade-up" style="animation-delay:.5s">${esc(e.tag)}</p>
        <p class="text-lg t-muted mt-5 max-w-2xl leading-relaxed fade-up" style="animation-delay:.65s">${esc(e.desc)}</p>
        <div class="flex flex-wrap gap-4 mt-8 fade-up" style="animation-delay:.8s"><a href="${base}register.html?pick=${e.id}" class="btn" data-cursor="GO">Register for this ${isWs ? 'workshop' : 'event'} <i class="fas fa-arrow-right rtl-flip"></i></a><a href="${base}index.html#${isWs ? 'workshops' : 'events'}" class="btn-ghost">Back to ${isWs ? 'workshops' : 'events'}</a></div>
      </div>
      <div class="lg:col-span-4 hidden lg:block fade-up" style="animation-delay:.3s" aria-hidden="true"><div class="orbit"><span class="o o1"></span><span class="o o2"></span><span class="o o3"></span><div class="core"><i class="fas ${e.icon}"></i></div><div class="num ev-num">${pad(i + 1)}</div></div></div>
    </div>
  </div>
  <div class="band my-16" aria-hidden="true"><div>${`<span>${esc(e.name)}<i class="fas ${e.icon}"></i></span><span class="t-accent">${esc(e.tag)}<i class="fas fa-star"></i></span>`.repeat(6)}</div></div>
  <div class="wrap">
    <figure class="evimg reveal"><img src="${base}${esc(e.img)}" alt="${esc(e.name)}" loading="lazy" onerror="this.parentNode.remove()"></figure>
    <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      ${fact('fa-layer-group', 'CATEGORY', catName(e.cat))}${fact('fa-users', 'TEAM SIZE', e.team)}${fact('fa-repeat', 'ROUNDS', e.rounds)}${fact('far fa-calendar', 'WHEN', e.when)}${fact('fa-location-dot', 'VENUE', e.venue)}${fact('fa-indian-rupee-sign', 'EVENT FEE', e.fee ? inr(e.fee) + (e.feeNote ? ' ' + e.feeNote : '') : 'In ' + inr(D.fees.base) + ' pass')}
    </div>
    <div class="grid lg:grid-cols-3 gap-6 mt-12">
      <div class="lg:col-span-2 space-y-6">
        ${e.speakers ? `<div class="panel corners p-7 reveal"><h2 class="hd text-3xl font-bold mb-6">${e.speakers.length > 1 ? 'Speakers' : 'Speaker'}</h2><div class="space-y-8">${e.speakers.map(p => `<div class="flex flex-col sm:flex-row gap-6"><div class="spk shrink-0"><img src="${base}${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" onerror="this.remove()"><span aria-hidden="true">${esc(p.name.replace(/^Dr\.? /, '').split(' ').map(w => w[0]).slice(0, 2).join(''))}</span></div><div><div class="hd text-3xl font-bold leading-tight">${esc(p.name)}</div><div class="mono text-[11px] tracking-wider t-accent mt-1">${esc(p.role)}</div><p class="font-semibold mt-3">${esc(p.topic)}</p><p class="t-muted mt-2 leading-relaxed">${esc(p.summary)}</p></div></div>`).join('')}</div></div>` : ''}
        ${e.points ? `<div class="panel corners p-7 reveal"><h2 class="hd text-3xl font-bold mb-5">What you will learn</h2><ul class="space-y-3">${rows(e.points)}</ul></div>` : ''}
        <div class="panel corners p-7 reveal"><h2 class="hd text-3xl font-bold mb-5">${isWs ? 'Before you come' : 'Rules and instructions'}</h2><ul class="space-y-3">${rows(e.instructions)}</ul></div>
      </div>
      <div class="space-y-6">
        <div class="panel corners p-7 reveal"><h2 class="hd text-3xl font-bold mb-4">${isWs ? 'Certificate' : 'Prizes'}</h2>${prizeBox}</div>
        <div class="panel corners p-7 reveal"><h2 class="hd text-3xl font-bold mb-4">Co-ordinators</h2><ul class="space-y-4">${people.map(c => `<li class="flex items-center gap-4"><i class="fas fa-user t-accent"></i><div><p class="font-medium">${esc(c.name)}</p><a href="tel:+91${esc(c.phone)}" class="text-sm t-muted">${esc(c.phone)}</a></div></li>`).join('')}</ul></div>
      </div>
    </div>
    <div class="grid sm:grid-cols-2 gap-4 mt-14">
      ${list.length > 2 ? `<a href="${href(prev)}" class="panel tilt p-6" data-tilt><div class="mono text-[10px] tracking-widest t-muted"><i class="fas fa-arrow-left rtl-flip me-2"></i>PREVIOUS</div><div class="hd text-3xl font-bold mt-1">${esc(prev.name)}</div></a>` : '<span></span>'}
      <a href="${href(next)}" class="panel tilt p-6 text-end" data-tilt><div class="mono text-[10px] tracking-widest t-muted">NEXT<i class="fas fa-arrow-right rtl-flip ms-2"></i></div><div class="hd text-3xl font-bold mt-1">${esc(next.name)}</div></a>
    </div>
  </div>`;
  refresh();
})();
