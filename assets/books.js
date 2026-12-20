/* =====================================================================
   BOOKSHELF — edit this list to add or change books.
   Every page with <div data-bookshelf></div> shows the shelf.
   Fields:
     id      short name used in links (publications.html#book-<id>)
     title   book title            sub    one line under the title
     about   2-3 lines shown when the book is opened
     price   printed-copy price in ₹ (leave 0 for "price on request")
     match   words that appear in the book's TITLE in your Google Sheet (Study material, BOOK rows);
             separate several with | . The Buy button opens that row's "Printed copy" in the portal.
     sample  free sample PDF in assets/book/ (leave '' if none)
     color   two colours for the cover      icon   an emoji for the cover
     cover   optional picture of the real cover, e.g. 'assets/book/covers/geography.webp'
     shop    publisher's own page for general buy (Classic Shelf). Shows a "Buy from the publisher" button;
             the old button then becomes "Order direct" for quick local sales through the portal.
     soon    true = shows "Coming soon" instead of Buy
   ===================================================================== */
window.EP_BOOKS = [
  { id: 'physics-xi', title: 'PHYSICS, CONNECTED', sub: 'Class XI · HS, NEET & JEE', price: 1125, match: 'xi',
    about: 'Class XI physics for the Boards, NEET and JEE. Each chapter builds on the last, and the end-of-chapter notes link by QR code to matching mock tests on this site.',
    shop: 'https://classicshelf.in/products/physics-connected-1', sample: 'assets/book/physics-connected-xi-sample.pdf', color: ['#13245C', '#2B4FB8'], icon: '⚛️' },
  { id: 'physics-xii', title: 'PHYSICS, CONNECTED', sub: 'Class XII · HS, NEET & JEE', price: 1100, match: 'xii',
    about: 'Class XII physics for the Boards, NEET and JEE, with worked problems, previous-year questions and QR-linked mock tests.',
    shop: 'https://classicshelf.in/products/physics-connected', sample: 'assets/book/physics-connected-xii-sample.pdf', color: ['#0E3B54', '#1C7EA8'], icon: '🧲' },
  { id: 'geography', title: 'ভূগোল দর্পণ', sub: 'Geography · WBCS & state exams', price: 0, match: 'geography|ভূগোল',
    about: 'Indian geography for WBCS and other state exams, in Bengali, with maps, tables and previous-year questions.',
    sample: 'assets/book/Bhugol_Darpan_Sample.pdf', color: ['#1E5A2E', '#3F9A55'], icon: '🌏',hide:true},
  { id: 'history', title: 'History', sub: 'Ancient, Medieval & Modern India', price: 0, match: 'history|ইতিহাস',
    about: 'Indian history for WBCS and competitive exams: timelines, mind maps and previous-year questions.',
    sample: 'assets/book/Itihas_Darpan_Sample.pdf', color: ['#5A2E12', '#A35A24'], icon: '🏛️',hide:true },
  { id: 'environment', title: 'Environmental Science', sub: 'EVS for TET & job exams', price: 0, match: 'environment|পরিবেশ|evs',
    about: 'Ecology, pollution, biodiversity and climate in simple language, for TET, WBCS and other job exams.',
    sample: '', color: ['#0F5047', '#22917F'], icon: '🌿', soon: true },
  { id: 'polity', title: 'Political Science', sub: 'Political theory & governance', price: 0, match: 'political|রাষ্ট্রবিজ্ঞান',
    about: 'Political theory, Indian government and international relations for graduate-level and state exams.',
    sample: '', color: ['#3B1F5C', '#6E43A8'], icon: '🗳️', soon: true, hide:true },
  { id: 'constitution', title: 'The Constitution', sub: 'Indian Polity & Constitution', price: 0, match: 'constitution|সংবিধান|polity',
    about: 'Articles, schedules, amendments and landmark cases, explained clearly with quick-revision tables.',
    sample: '', color: ['#5C1A24', '#A8323F'], icon: '📜', soon: true, hide:true },
  { id: 'maths-reasoning', title: 'Mathematics & Reasoning', sub: 'Arithmetic, data & logic', price: 0, match: 'math|reasoning|গণিত',
    about: 'Arithmetic, data interpretation and logical reasoning with short-cut methods and timed practice sets.',
    sample: '', color: ['#4A3B0B', '#B08A1C'], icon: '🧮', soon: true },
  { id: 'Electronics', title: 'Electronics for Competitive Examinations', sub: 'Electronics B.Sc, M.Sc', price: 1050, match: 'Electronics|reasoning|ইলেক্ট্রনিক্স',
    about: 'Electronics_for_Competitive_Physics with short-cut methods and timed practice sets.',
    sample: '', color: ['#4A3B0B', '#B08A1C'], icon: '🧮', soon: false, hide:true },
  { id: 'Solid-State-Physics', title: 'Solid State Physics for Competitive Examinations', sub: 'Solid State Physics BSc, MSc', price: 1150, match: 'Solid State Physics|Condensed Matter Physics|পদার্থবিদ্যা',
    about: 'Solid State Physics for Competitive Physics with short-cut methods and timed practice sets.',
    sample: '', color: ['#4A3B0B', '#B08A1C'], icon: '🧮', soon: false, hide:true },
  { id: 'Classical_Quantum_Mechanics_SAMPLE', title: 'Classical and Quantum Mechanics for Competitive Examinations BSc, MSc', sub: 'Classical and Quantum Mechanics', price: 1500, match: 'math|reasoning|গণিত',
    about: 'Classical and Quantum Mechanics with short-cut methods and timed practice sets.',
    sample: '', color: ['#4A3B0B', '#B08A1C'], icon: '🧮', soon: false, hide:true },
 { id: 'Mechanics-Electromagnetic-Oscillations-SAMPLE', title: 'Mechanics & Electromagnetic Oscillations for Competitive Examinations BSc, MSc', sub: 'Mechanics & Electromagnetic Oscillations', price: 1200, match: 'Mechanics Oscillations|Electromagnetic Oscillations|তড়িৎচুম্বক',
    about: 'Mechanics & Electromagnetic Oscillations with short-cut methods and timed practice sets.',
    sample: '', color: ['#4A3B0B', '#B08A1C'], icon: '🧮', soon: false, hide:true },
];

(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const rs = n => '₹' + Number(n).toLocaleString('en-IN');
  const buyUrl = b => 'portal.html?book=' + encodeURIComponent(b.match || b.id) + '#study';
  const cover = (b, big) => b.cover
    ? `<img class="bk-img" src="${esc(b.cover)}" alt="${esc(b.title)} cover" loading="lazy">`
    : `<span class="bk-cov${big ? ' big' : ''}" style="--c1:${b.color[0]};--c2:${b.color[1]}"><i>${b.icon || '📘'}</i><b>${esc(b.title)}</b><small>${esc(b.sub)}</small></span>`;

  function render(root) {
    const books = (window.EP_BOOKS || []).filter(b => !b.hide);
    if (!books.length) return;
    root.classList.add('bk-shelf');
    root.innerHTML = `<div class="bk-front" aria-live="polite"></div>
      <div class="bk-row" role="tablist" aria-label="Books">${books.map((b, i) =>
        `<button type="button" class="bk-tile" role="tab" data-i="${i}" aria-label="${esc(b.title + ' — ' + b.sub)}">${cover(b)}${b.soon ? '<em>Soon</em>' : ''}</button>`).join('')}</div>`;
    const front = root.querySelector('.bk-front');
    function show(i, scroll) {
      const b = books[i];
      root.querySelectorAll('.bk-tile').forEach(t => t.classList.toggle('on', +t.dataset.i === i));
      const buy = b.soon
        ? `<span class="btn line bk-soon">⏳ Coming soon</span><a class="btn line" href="https://wa.me/917365023766?text=${encodeURIComponent('I would like the book: ' + b.title + ' (' + b.sub + ')')}" target="_blank" rel="noopener">Tell me when it's ready</a>`
        : b.shop
          ? `<a class="btn gold" href="${esc(b.shop)}" target="_blank" rel="noopener">🛒 Buy from the publisher</a><a class="btn line" href="${buyUrl(b)}">Order direct (local)${b.price ? ' <small>' + rs(b.price) + '</small>' : ''}</a>`
          : `<a class="btn gold" href="${buyUrl(b)}">🛒 Buy printed copy${b.price ? ' <small>' + rs(b.price) + '</small>' : ''}</a>`;
      front.innerHTML = `<div class="bk-pop">${cover(b, true)}</div>
        <div class="bk-info"><h3>${esc(b.title)}</h3><p class="bk-sub">${esc(b.sub)}</p><p>${esc(b.about)}</p>
          <p class="bk-price">${b.soon ? 'Printed copy: coming soon' : b.price ? 'Printed copy ' + rs(b.price) + ' + delivery' : 'Price on request'}</p></div>
        <div class="bk-btns">${buy}${b.sample ? `<a class="btn line" href="${esc(b.sample)}" target="_blank" rel="noopener">👁 Free sample</a>` : ''}</div>`;
      front.classList.remove('bk-in'); void front.offsetWidth; front.classList.add('bk-in');
      if (scroll) front.scrollIntoView({behavior: 'smooth', block: 'nearest'});
      try { history.replaceState(null, '', '#book-' + b.id); } catch (e) {}
    }
    root.querySelector('.bk-row').addEventListener('click', e => { const t = e.target.closest('.bk-tile'); if (t) show(+t.dataset.i, true); });
    const want = (location.hash.match(/^#book-(.+)$/) || [])[1];
    const start = Math.max(0, books.findIndex(b => b.id === want));
    show(start, false);
    if (want) setTimeout(() => root.scrollIntoView({behavior: 'smooth', block: 'start'}), 300);
  }
  const go = () => document.querySelectorAll('[data-bookshelf]').forEach(render);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
