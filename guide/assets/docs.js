/* ==========================================================================
   Moteur du guide — générique, ne pas modifier par projet.
   Toute la configuration (nom, icône, plan) est dans assets/guide.config.js,
   chargé AVANT ce fichier. Chaque page ne contient que son <main class="doc">.

   Génère : header + recherche (Ctrl K), sidebar, fil d'Ariane, table des
   matières avec suivi de lecture, blocs de code (coloration + "Copier"),
   onglets, ancres, page précédente / suivante, pied de page, menu mobile.
   ========================================================================== */
(function () {
  'use strict';

  const CFG = window.GUIDE || {};
  const NAV = CFG.nav || [];
  const T = Object.assign(
    {
      search: 'Rechercher dans le guide…',
      onThisPage: 'Sur cette page',
      previous: 'Précédent',
      next: 'Suivant',
      step: 'Étape',
      copy: 'Copier',
      copied: 'Copié',
      noResult: 'Aucun résultat',
      menu: 'Menu',
      tocLabel: 'Sommaire du guide',
    },
    CFG.labels || {},
  );

  const FLAT = NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })));
  const current = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
  const main = document.querySelector('main.doc');
  if (!main) return;

  // ---------------------------------------------------------------------
  // Header
  // ---------------------------------------------------------------------
  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <button class="menu-btn" aria-label="${T.menu}"><i class="bi bi-list"></i></button>
    <a class="brand" href="index.html">
      <span class="brand-logo"><i class="bi ${esc(CFG.icon || 'bi-book')}"></i></span>
      ${esc(CFG.project || 'Projet')} <span class="brand-tag">${esc(CFG.tag || 'Guide')}</span>
    </a>
    <div class="search">
      <i class="bi bi-search"></i>
      <input type="search" placeholder="${T.search}" aria-label="${T.search}" />
      <kbd>Ctrl K</kbd>
      <div class="search-results" role="listbox"></div>
    </div>
    ${(CFG.links || [])
      .map((l) => `<a class="header-link" href="${esc(l.href)}"><i class="bi ${esc(l.icon || 'bi-link-45deg')}"></i><span>${esc(l.label)}</span></a>`)
      .join('')}`;

  // ---------------------------------------------------------------------
  // Sidebar
  // ---------------------------------------------------------------------
  const sidebar = document.createElement('nav');
  sidebar.className = 'sidebar';
  sidebar.setAttribute('aria-label', T.tocLabel);
  sidebar.innerHTML = NAV.map(
    (g) => `
    <div class="nav-group">
      <span class="nav-title">${esc(g.title)}</span>
      ${g.items
        .map(
          (i) => `<a class="nav-link${i.href === current ? ' active' : ''}" href="${esc(i.href)}">
            ${i.num ? `<span class="num">${i.num}</span>` : `<i class="bi ${esc(i.icon || 'bi-file-earmark-text')}"></i>`}
            <span>${esc(i.label)}</span></a>`,
        )
        .join('')}
    </div>`,
  ).join('');

  // ---------------------------------------------------------------------
  // Layout : header + [sidebar | contenu | table des matières]
  // ---------------------------------------------------------------------
  const layout = document.createElement('div');
  layout.className = 'layout';
  const toc = document.createElement('aside');
  toc.className = 'toc';
  main.parentNode.insertBefore(header, main);
  main.parentNode.insertBefore(layout, main);
  layout.append(sidebar, main, toc);

  // Fil d'Ariane (pas sur la page d'accueil avec hero)
  const me = FLAT.find((i) => i.href === current);
  if (me && !main.querySelector('.hero')) {
    const bc = document.createElement('div');
    bc.className = 'breadcrumb';
    bc.innerHTML = `${esc(me.group)} <i class="bi bi-chevron-right"></i> ${me.num ? T.step + ' ' + me.num : esc(me.label)}`;
    main.prepend(bc);
  }

  // ---------------------------------------------------------------------
  // Blocs de code : <script type="text/x-code" data-lang="java" data-file="...">
  // Le contenu n'a pas besoin d'être échappé (seule interdiction : "</script").
  // ---------------------------------------------------------------------
  const LANG_LABEL = { xml: 'XML', html: 'HTML', ini: 'properties', ts: 'TypeScript', typescript: 'TypeScript', bash: 'Terminal', shell: 'Terminal', js: 'JavaScript', javascript: 'JavaScript' };
  main.querySelectorAll('script[type="text/x-code"]').forEach((s) => {
    const lang = s.dataset.lang || 'plaintext';
    const code = dedent(s.textContent);
    const block = document.createElement('div');
    block.className = 'code';
    block.innerHTML = `
      <div class="code-head">
        <span class="code-file">${s.dataset.file ? '<i class="bi bi-file-earmark-code"></i> ' + esc(s.dataset.file) : ''}</span>
        <span class="code-lang">${LANG_LABEL[lang] || lang}</span>
        <button class="code-copy" type="button"><i class="bi bi-copy"></i> ${T.copy}</button>
      </div>
      <pre><code class="language-${lang === 'html' ? 'xml' : lang}"></code></pre>`;
    const el = block.querySelector('code');
    el.textContent = code;
    if (window.hljs) {
      try {
        window.hljs.highlightElement(el);
      } catch (e) {
        /* langage non chargé : le code reste lisible sans couleurs */
      }
    }
    block.querySelector('.code-copy').addEventListener('click', (ev) => {
      const btn = ev.currentTarget;
      copyText(code).then(() => {
        btn.innerHTML = `<i class="bi bi-check2"></i> ${T.copied}`;
        setTimeout(() => (btn.innerHTML = `<i class="bi bi-copy"></i> ${T.copy}`), 1500);
      });
    });
    s.replaceWith(block);
  });

  // ---------------------------------------------------------------------
  // Onglets : <div class="tabs"><div class="tab" data-label="...">…</div></div>
  // ---------------------------------------------------------------------
  main.querySelectorAll('.tabs').forEach((tabs) => {
    const panes = [...tabs.querySelectorAll(':scope > .tab')];
    if (!panes.length) return;
    const bar = document.createElement('div');
    bar.className = 'tab-buttons';
    panes.forEach((pane, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = pane.dataset.label;
      b.addEventListener('click', () => {
        panes.forEach((p, j) => (p.hidden = j !== i));
        bar.querySelectorAll('button').forEach((x, j) => x.classList.toggle('active', j === i));
      });
      bar.appendChild(b);
      pane.hidden = i !== 0;
    });
    bar.firstChild.classList.add('active');
    tabs.prepend(bar);
  });

  // Tableaux : défilement horizontal sur mobile
  main.querySelectorAll('table').forEach((t) => {
    if (t.parentElement.classList.contains('table-wrap')) return;
    const w = document.createElement('div');
    w.className = 'table-wrap';
    t.replaceWith(w);
    w.appendChild(t);
  });

  // ---------------------------------------------------------------------
  // Ancres + table des matières
  // ---------------------------------------------------------------------
  const heads = [...main.querySelectorAll('h2, h3')];
  const used = new Set();
  heads.forEach((h) => {
    h.dataset.label = h.textContent.trim();
    if (!h.id) {
      let id = slugify(h.textContent);
      while (used.has(id)) id += '-2';
      h.id = id;
    }
    used.add(h.id);
    const a = document.createElement('a');
    a.className = 'anchor';
    a.href = '#' + h.id;
    a.textContent = '#';
    a.setAttribute('aria-hidden', 'true');
    h.appendChild(a);
  });
  if (heads.length) {
    toc.innerHTML =
      `<p class="toc-title">${T.onThisPage}</p>` +
      heads.map((h) => `<a class="lvl-${h.tagName[1]}" href="#${h.id}">${esc(h.dataset.label)}</a>`).join('');
    const links = new Map([...toc.querySelectorAll('a')].map((a) => [a.getAttribute('href').slice(1), a]));
    const visible = new Set();
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
          const first = heads.find((h) => visible.has(h.id));
          if (first) {
            links.forEach((a) => a.classList.remove('active'));
            links.get(first.id)?.classList.add('active');
          }
        },
        { rootMargin: '-70px 0px -65% 0px' },
      );
      heads.forEach((h) => io.observe(h));
    }
  }

  // ---------------------------------------------------------------------
  // Précédent / suivant + pied de page
  // ---------------------------------------------------------------------
  const idx = FLAT.findIndex((i) => i.href === current);
  if (idx >= 0) {
    const prev = FLAT[idx - 1];
    const next = FLAT[idx + 1];
    const pager = document.createElement('nav');
    pager.className = 'pager';
    pager.innerHTML =
      (prev ? `<a class="prev" href="${esc(prev.href)}"><small><i class="bi bi-arrow-left"></i> ${T.previous}</small><strong>${esc(prev.label)}</strong></a>` : '') +
      (next ? `<a class="next" href="${esc(next.href)}"><small>${T.next} <i class="bi bi-arrow-right"></i></small><strong>${esc(next.label)}</strong></a>` : '');
    main.appendChild(pager);
  }
  if (CFG.footer) {
    const footer = document.createElement('p');
    footer.className = 'site-footer';
    footer.textContent = CFG.footer;
    main.appendChild(footer);
  }

  // ---------------------------------------------------------------------
  // Recherche : titres + mots-clés des pages, intertitres de la page courante
  // ---------------------------------------------------------------------
  const input = header.querySelector('.search input');
  const results = header.querySelector('.search-results');
  const localHeads = heads.map((h) => ({ href: '#' + h.id, label: h.dataset.label, group: T.onThisPage, keys: '' }));
  let active = 0;

  function render(q) {
    const norm = normalize(q);
    if (!norm) return results.classList.remove('open');
    const hits = [...FLAT, ...localHeads]
      .filter((i) => normalize(`${i.label} ${i.keys || ''} ${i.group}`).includes(norm))
      .slice(0, 12);
    active = 0;
    results.innerHTML = hits.length
      ? hits.map((h, i) => `<a href="${esc(h.href)}" class="${i === 0 ? 'active' : ''}">${esc(h.label)}<small>${esc(h.group)}</small></a>`).join('')
      : `<div class="search-empty">${T.noResult}</div>`;
    results.classList.add('open');
  }

  input.addEventListener('input', () => render(input.value));
  input.addEventListener('keydown', (e) => {
    const items = [...results.querySelectorAll('a')];
    if (!items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((a, i) => a.classList.toggle('active', i === active));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      location.href = items[active].getAttribute('href');
      results.classList.remove('open');
    } else if (e.key === 'Escape') {
      results.classList.remove('open');
      input.blur();
    }
  });
  document.addEventListener('click', (e) => {
    if (!header.querySelector('.search').contains(e.target)) results.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      input.focus();
      input.select();
    }
  });

  // Menu mobile
  header.querySelector('.menu-btn').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  sidebar.addEventListener('click', (e) => {
    if (e.target.closest('a')) document.body.classList.remove('nav-open');
  });

  // Sidebar centrée sur la page active (sans faire défiler la page)
  const activeLink = sidebar.querySelector('.nav-link.active');
  if (activeLink) sidebar.scrollTop = activeLink.offsetTop - sidebar.clientHeight / 2;

  // Les ids générés n'existaient pas au chargement : on rejoue l'ancre de l'URL
  if (location.hash) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }

  // ---------------------------------------------------------------------
  // Utilitaires
  // ---------------------------------------------------------------------
  function dedent(text) {
    const lines = text.replace(/^\n+|\s+$/g, '').split('\n');
    const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
    const indent = indents.length ? Math.min(...indents) : 0;
    return lines.map((l) => l.slice(indent)).join('\n');
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function normalize(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  }

  function slugify(s) {
    return normalize(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    // Repli pour file:// (pas de contexte sécurisé)
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    return Promise.resolve();
  }
})();
