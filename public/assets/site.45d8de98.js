/*!
 * Scout: search, the phone menu, the side navigation and "on this page".
 * Every page works without this file; it only adds to them.
 */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- theme button for phones (wider screens use the site bar's) ---------- */
  const themeBtn = $('#theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', () => { if (window.MiniTheme) window.MiniTheme.cycle(); });

  /* ---------- side navigation ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.twist');
    if (!t) return;
    const li = t.closest('.branch');
    const open = li.classList.toggle('open');
    t.setAttribute('aria-expanded', String(open));
  });
  const side = $('#side');
  const menuBtn = $('[data-menu]');
  if (side && menuBtn) {
    menuBtn.hidden = false;
    const set = (open) => { document.body.classList.toggle('menu-open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
    menuBtn.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
    document.addEventListener('click', (e) => { if (document.body.classList.contains('menu-open') && !e.target.closest('#side, [data-menu]')) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    const cur = $('[aria-current="page"]', side);
    if (cur) cur.scrollIntoView({ block: 'center' });
    window.scrollTo(0, 0);
  }

  /* ---------- on this page: mark the section being read ---------- */
  const tocLinks = $$('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(tocLinks.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
    const heads = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); }
      const first = heads.find((h) => seen.has(h)) || heads.filter((h) => h.getBoundingClientRect().top < 100).pop();
      tocLinks.forEach((a) => a.classList.toggle('on', !!first && byId.get(first.id) === a));
    }, { rootMargin: '-70px 0px -55% 0px' });
    heads.forEach((h) => io.observe(h));
  }

  /* ---------- search ---------- */
  const dataUrl = document.body.dataset.search;
  let data = null; let loading = null;
  const load = () => loading || (loading = fetch(dataUrl).then((r) => r.json()).then((d) => {
    data = d.map(([title, url, where, heads, text]) => ({ title, url, where, heads, text, lt: title.toLowerCase(), lh: heads.toLowerCase(), lx: text.toLowerCase() }));
    return data;
  }));

  const dlg = document.createElement('dialog');
  dlg.className = 'search-dlg';
  dlg.setAttribute('aria-label', 'Search all guides');
  dlg.innerHTML = `<div class="search-panel">
      <label class="search-box"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
        <input type="search" placeholder="Search all guides" autocomplete="off" spellcheck="false" aria-controls="search-results" aria-describedby="search-note">
        <kbd data-close title="Close">Esc</kbd></label>
      <ul class="results" id="search-results" role="listbox" aria-label="Results"></ul>
      <p class="search-note" id="search-note" role="status">Type to search every page.</p>
    </div>`;
  document.body.append(dlg);
  const input = $('input', dlg); const list = $('.results', dlg); const note = $('.search-note', dlg);
  let sel = 0; let hits = [];

  const reFor = (w) => new RegExp(`(?:^|[^\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'gu');
  function score(d, words) {
    let s = 0;
    for (const w of words) {
      const re = reFor(w);
      let ws = 0;
      if (re.test(d.lt)) ws += d.lt.startsWith(w) ? 14 : 10;
      re.lastIndex = 0;
      if (re.test(d.lh)) ws += 5;
      re.lastIndex = 0;
      const c = (d.lx.match(re) || []).length;
      if (c) ws += Math.min(c, 8);
      if (!ws) return 0; // every word must start a word somewhere
      s += ws;
    }
    return s;
  }
  function snippet(d, words) {
    let at = -1;
    for (const w of words) { const m = reFor(w).exec(d.lx); if (m) { at = m.index; break; } }
    if (at < 0) return esc(d.text.slice(0, 150)) + '…';
    const start = Math.max(0, at - 60);
    let s = esc((start ? '…' : '') + d.text.slice(start, start + 170) + '…');
    for (const w of words) s = s.replace(new RegExp(`(^|[^\\p{L}\\p{N}])(${esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'giu'), '$1<mark>$2</mark>');
    return s;
  }
  function render() {
    const q = input.value.trim().toLowerCase();
    if (!q) { list.innerHTML = ''; note.textContent = 'Type to search every page.'; note.hidden = false; return; }
    if (!data) { note.textContent = 'Loading…'; load().then(render); return; }
    const raw = q.split(/\s+/).filter(Boolean);
    hits = data.map((d) => ({ d, s: score(d, raw) })).filter((h) => h.s).sort((a, b) => b.s - a.s).slice(0, 30);
    sel = 0;
    list.innerHTML = hits.map((h, i) => `<li role="none"><a role="option" href="${h.d.url}" aria-selected="${i === sel}"><strong>${esc(h.d.title)}</strong><small>${esc(h.d.where)}</small><span>${snippet(h.d, raw)}</span></a></li>`).join('');
    note.hidden = hits.length > 0;
    note.textContent = hits.length ? '' : `Nothing matches “${input.value.trim()}”.`;
  }
  function move(by) {
    const opts = $$('[role="option"]', list); if (!opts.length) return;
    sel = (sel + by + opts.length) % opts.length;
    opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === sel)));
    opts[sel].scrollIntoView({ block: 'nearest' });
  }
  function open() {
    if (dlg.open) return;
    dlg.showModal(); input.select(); load(); render();
  }
  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') { const a = $$('[role="option"]', list)[sel]; if (a) { e.preventDefault(); location.href = a.href; } }
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  $$('[data-search-open]').forEach((b) => b.addEventListener('click', open));

  /* ---------- keys: / to search, [ and ] for previous and next ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || dlg.open) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === '/') { e.preventDefault(); open(); }
    else if (e.key === '[' || e.key === ']') { const a = $(e.key === '[' ? '.pager .prev' : '.pager .next'); if (a) location.href = a.href; }
  });
})();
