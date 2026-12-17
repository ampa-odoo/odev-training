/* Odev training slides: renderer and navigation. Content lives in js/slides.js. */
(function () {
  'use strict';

  var SLIDES = window.SLIDES || [];
  var TOTAL = SLIDES.length;
  var STORE_KEY = 'odev-training.sidebar';
  var current = 0;

  var $ = function (sel) { return document.querySelector(sel); };
  var body = document.body;
  var stage = $('#stage');
  var nav = $('#nav');

  /* ---------- text helpers ---------- */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var URL_RE = /(https?:\/\/[^\s<>"']*[^\s<>"'.,;:!?)\]])/g;

  // Escape everything, then apply `code`, **bold** and bare URL links.
  function fmt(s) {
    var parts = String(s).split(/(`[^`]+`)/);
    return parts.map(function (p) {
      if (p.length > 1 && p.charAt(0) === '`' && p.charAt(p.length - 1) === '`') {
        return '<code>' + esc(p.slice(1, -1)) + '</code>';
      }
      var h = esc(p);
      h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      h = h.replace(URL_RE, function (u) {
        return '<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>';
      });
      return h;
    }).join('');
  }

  // Map command name to the index of its main slide
  var cmdIndex = {};
  SLIDES.forEach(function (s, i) { if (s.cmdId && !(s.cmdId in cmdIndex)) cmdIndex[s.cmdId] = i; });
  function cmdHref(name) { return (name in cmdIndex) ? '#' + (cmdIndex[name] + 1) : '#'; }

  /* ---------- blocks ---------- */
  function card(title, inner, extra) {
    return '<section class="card ' + (extra || '') + '">' +
      (title ? '<h3 class="card-h">' + fmt(title) + '</h3>' : '') + inner + '</section>';
  }

  function codeBlock(src, lang) {
    return '<div class="code"><button class="copy" type="button" aria-label="Copy code">Copy</button>' +
      '<pre><code class="language-' + esc(lang || 'plaintext') + '">' + esc(src) + '</code></pre></div>';
  }

  var PILLS = [
    ['Expected:', 'ok'], ['If it fails:', 'fail'], ['Tip:', 'tip'], ['AI:', 'ai'], ['Rule:', 'rule']
  ];

  function checkItem(text) {
    for (var i = 0; i < PILLS.length; i++) {
      var p = PILLS[i][0];
      if (text.indexOf(p) === 0) {
        return '<li><span class="pill pill-' + PILLS[i][1] + '">' + esc(p.slice(0, -1)) + '</span>' +
          '<span>' + fmt(text.slice(p.length).trim()) + '</span></li>';
      }
    }
    return '<li><span>' + fmt(text) + '</span></li>';
  }

  function block(b) {
    switch (b.t) {
      case 'list':
        return card(b.title, '<ul class="list">' + b.items.map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ul>');
      case 'steps':
        return card(b.title, '<ol class="steps">' + b.items.map(function (x) {
          if (Array.isArray(x)) return '<li><div>' + fmt(x[0]) + '</div>' + codeBlock(x[1], 'bash') + '</li>';
          return '<li><div>' + fmt(x) + '</div></li>';
        }).join('') + '</ol>');
      case 'kv':
        return card(b.title, '<dl class="kv">' + b.rows.map(function (r) {
          return '<div class="kv-row"><dt>' + (b.plain ? fmt(r[0]) : '<code>' + esc(r[0]) + '</code>') + '</dt>' +
            '<dd>' + fmt(r[1]) + '</dd></div>';
        }).join('') + '</dl>');
      case 'code':
        return card(b.title, (b.text ? '<p class="card-p">' + fmt(b.text) + '</p>' : '') + codeBlock(b.src, b.lang), 'card-code');
      case 'note':
        return '<aside class="note note-' + esc(b.kind) + '"><span class="note-i" aria-hidden="true">' +
          (b.kind === 'warn' ? '!' : 'i') + '</span><div>' + fmt(b.text) + '</div></aside>';
      case 'mermaid':
        return card(b.title, '<div class="mermaid-box"><pre class="mermaid-src">' + esc(b.src) + '</pre></div>', 'card-diagram');
      case 'chips':
        return card(b.title, (b.text ? '<p class="card-p">' + fmt(b.text) + '</p>' : '') +
          '<div class="chips">' + b.items.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('') + '</div>');
      case 'checks':
        return card(b.title, '<ul class="checks">' + b.items.map(checkItem).join('') + '</ul>');
      default:
        return '';
    }
  }

  /* ---------- slide kinds ---------- */
  function head(s) {
    var tags = (s.tags || []).map(function (t) {
      return '<span class="tag tag-' + esc(t.kind) + '">' + esc(t.text) + '</span>';
    }).join('');
    return '<header class="slide-head">' +
      (s.kicker ? '<div class="kicker">' + esc(s.kicker) + '</div>' : '') +
      '<div class="title-row"><h1 class="title' + (s.titleMono ? ' mono' : '') + '">' + esc(s.title) + '</h1>' + tags + '</div>' +
      (s.lead ? '<p class="lead">' + fmt(s.lead) + '</p>' : '') +
      '</header>';
  }

  function renderTitle(s) {
    return '<div class="hero">' +
      '<div class="hero-main">' +
      '<h1 class="hero-title"><span class="mono brand">' + esc(s.titleMono) + '</span> ' + esc(s.title) + '</h1>' +
      '<p class="hero-lead">' + fmt(s.lead) + '</p>' +
      '<p class="author"><strong>' + esc(s.author) + '</strong><span>' + esc(s.role) + '</span></p>' +
      '</div>' +
      card('Agenda', '<ol class="agenda">' + s.agenda.map(function (a) { return '<li>' + fmt(a) + '</li>'; }).join('') + '</ol>', 'agenda-card') +
      '</div>';
  }

  function renderSection(s) {
    return '<div class="centered">' +
      '<div class="kicker">' + esc(s.kicker) + '</div>' +
      '<h1 class="big">' + esc(s.title) + '</h1>' +
      (s.lead ? '<p class="lead">' + fmt(s.lead) + '</p>' : '') + '</div>';
  }

  function renderCenter(s) {
    return '<div class="centered">' +
      '<h1 class="big' + (s.gradient ? ' gradient' : '') + '">' + esc(s.title) + '</h1>' +
      (s.url ? '<a class="big-url" href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.url) + '</a>' : '') +
      '</div>';
  }

  function renderContent(s) {
    var cols = s.cols.map(function (c) { return '<div class="col">' + c.map(block).join('') + '</div>'; }).join('');
    return head(s) + '<div class="cols cols-' + s.cols.length + '">' + cols + '</div>' +
      (s.below.length ? '<div class="below">' + s.below.map(block).join('') + '</div>' : '');
  }

  function renderOptions(s) {
    var rows = s.rows.map(function (r) {
      return '<tr><td><code>' + esc(r[0]) + '</code></td><td>' + fmt(r[1]) + '</td>' +
        '<td><code class="dark">' + esc(r[2]) + '</code></td></tr>';
    }).join('');
    return head(s) + '<div class="card table-wrap"><table class="opts"><thead><tr><th>Option</th><th>What it does</th><th>Example</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' +
      (s.foot ? '<p class="foot">' + fmt(s.foot) + '</p>' : '');
  }

  function renderReference(s) {
    var cols = [];
    s.groups.forEach(function (g) {
      var items = g.items.map(function (it) {
        return '<a class="ref-item" href="' + cmdHref(it[0]) + '">' +
          '<span class="ref-name"><code>' + esc(it[0]) + '</code>' + (it[1] ? ' <span class="ref-alias">(' + esc(it[1]) + ')</span>' : '') + '</span>' +
          '<span class="ref-desc">' + esc(it[2]) + '</span>' +
          (it[3] ? '<span class="tag tag-plugin">' + esc(it[3]) + '</span>' : '') +
          '</a>';
      }).join('');
      var html = '<section class="card ref-group ref-' + esc(g.name.toLowerCase().replace(/[^a-z]+/g, '-')) + '">' +
        '<h3 class="card-h">' + esc(g.name) + '</h3><div class="ref-items">' + items + '</div></section>';
      var c = g.col || 0;
      (cols[c] = cols[c] || []).push(html);
    });
    var grid = cols.map(function (c) { return '<div class="ref-col">' + c.join('') + '</div>'; }).join('');
    return head(s) + '<div class="ref-grid">' + grid + '</div><p class="foot">' + fmt(s.foot) + '</p>';
  }

  function renderPhases(s) {
    var cards = s.phases.map(function (p) {
      return '<section class="card phase"><div class="phase-top"><span class="phase-n">' + p[0] + '</span>' +
        '<div><h3 class="phase-t">' + esc(p[1]) + '</h3><div class="phase-r">' + esc(p[2]) + '</div></div></div>' +
        '<div class="chips">' + p[3].map(function (c) {
          return '<a class="chip chip-link" href="' + cmdHref(c) + '">' + esc(c) + '</a>';
        }).join('') + '</div></section>';
    }).join('');
    return head(s) + '<div class="phase-grid">' + cards + '</div><p class="foot">' + fmt(s.foot) + '</p>';
  }

  function renderSkills(s) {
    var cards = s.skills.map(function (k) {
      var cat = k[1].toLowerCase();
      return '<section class="card skill skill-' + cat + '"><div class="skill-cat">' + esc(k[1]) + '</div>' +
        '<h3 class="skill-n"><code>' + esc(k[0]) + '</code></h3><p>' + fmt(k[2]) + '</p></section>';
    }).join('');
    var legend = s.cats.map(function (c) {
      return '<span class="legend-i skill-' + c.toLowerCase() + '"><i></i>' + esc(c) + '</span>';
    }).join('');
    return head(s) + '<div class="skill-grid">' + cards + '</div>' +
      '<div class="skill-foot"><p class="foot">' + fmt(s.foot) + '</p><div class="legend">' + legend + '</div></div>';
  }

  var RENDER = {
    title: renderTitle, section: renderSection, center: renderCenter, content: renderContent,
    options: renderOptions, reference: renderReference, phases: renderPhases, skills: renderSkills
  };

  /* ---------- sidebar ---------- */
  function buildNav() {
    var html = '';
    var last = null;
    SLIDES.forEach(function (s, i) {
      if (s.section !== last) {
        if (last !== null) html += '</ul>';
        html += '<h2 class="nav-h">' + esc(s.section) + '</h2><ul class="nav-list">';
        last = s.section;
      }
      html += '<li><a href="#' + (i + 1) + '" data-i="' + i + '"' + (s.navMono ? ' class="mono"' : '') + '>' +
        '<span class="nav-n">' + (i + 1) + '</span><span class="nav-l">' + esc(s.nav) + '</span></a></li>';
    });
    nav.innerHTML = html + '</ul>';
    nav.addEventListener('click', function () { if (isMobile()) closeMobileNav(); });
  }

  /* ---------- rendering ---------- */
  function decorate(root) {
    if (window.hljs) {
      root.querySelectorAll('pre code').forEach(function (el) {
        if (!el.classList.contains('language-plaintext')) window.hljs.highlightElement(el);
      });
    }
    renderMermaid(root);
  }

  var mermaidSeq = 0;
  function renderMermaid(root) {
    var boxes = root.querySelectorAll('.mermaid-box:not([data-done])');
    if (!boxes.length) return;
    if (!window.mermaid) return; // re-run on "mermaid-ready"
    boxes.forEach(function (box) {
      var src = box.querySelector('.mermaid-src').textContent;
      var id = 'mmd-' + (++mermaidSeq);
      box.setAttribute('data-done', '1');
      window.mermaid.render(id, src).then(function (r) {
        box.innerHTML = r.svg;
      }).catch(function (e) {
        box.removeAttribute('data-done');
        console.error('Mermaid render failed', e);
      });
    });
  }
  window.addEventListener('mermaid-ready', function () { renderMermaid(stage); });

  function show(i) {
    current = Math.max(0, Math.min(TOTAL - 1, i));
    var s = SLIDES[current];
    var fn = RENDER[s.kind] || renderContent;
    stage.innerHTML = '<article class="slide slide-' + s.kind + '">' + fn(s) + '</article>';
    stage.scrollTop = 0;
    decorate(stage);

    $('#count').textContent = (current + 1) + ' / ' + TOTAL;
    $('#section-name').textContent = s.section;
    $('#progress-bar').style.width = ((current + 1) / TOTAL * 100) + '%';
    $('#prev').disabled = current === 0;
    $('#next').disabled = current === TOTAL - 1;
    document.title = (s.title || s.nav) + ' · Odev training';

    var prev = nav.querySelector('a.active');
    if (prev) { prev.classList.remove('active'); prev.removeAttribute('aria-current'); }
    var a = nav.querySelector('a[data-i="' + current + '"]');
    if (a) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
      a.scrollIntoView({ block: 'nearest' });
    }
  }

  function indexFromHash() {
    var n = parseInt((location.hash || '').replace('#', ''), 10);
    return (n >= 1 && n <= TOTAL) ? n - 1 : 0;
  }

  function go(i) {
    i = Math.max(0, Math.min(TOTAL - 1, i));
    if (i === current && location.hash === '#' + (i + 1)) return;
    location.hash = '#' + (i + 1); // hashchange renders it
  }
  function next() { go(current + 1); }
  function prev() { go(current - 1); }

  /* ---------- sidebar state ---------- */
  function isMobile() { return window.matchMedia('(max-width: 900px)').matches; }
  function setSidebar(open, remember) {
    body.classList.toggle('sidebar-hidden', !open);
    if (remember) { try { localStorage.setItem(STORE_KEY, open ? '1' : '0'); } catch (e) { /* ignore */ } }
  }
  function openMobileNav() { body.classList.add('nav-open'); }
  function closeMobileNav() { body.classList.remove('nav-open'); }
  function toggleSidebar() {
    if (isMobile()) { body.classList.toggle('nav-open'); return; }
    setSidebar(body.classList.contains('sidebar-hidden'), true);
  }

  var sidebarBeforeFs = null;
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
  document.addEventListener('fullscreenchange', function () {
    if (document.fullscreenElement) {
      sidebarBeforeFs = !body.classList.contains('sidebar-hidden');
      setSidebar(false, false);
      body.classList.add('is-fullscreen');
    } else {
      body.classList.remove('is-fullscreen');
      if (sidebarBeforeFs !== null) setSidebar(sidebarBeforeFs, false);
      sidebarBeforeFs = null;
    }
  });

  /* ---------- copy buttons ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy') ? resolve() : reject(new Error('copy failed')); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }
  stage.addEventListener('click', function (e) {
    var btn = e.target.closest('.copy');
    if (!btn) return;
    var src = btn.parentNode.querySelector('code').textContent;
    var text = src.split('\n').map(function (l) { return l.replace(/^\$ /, ''); }).join('\n');
    copyText(text).then(function () {
      btn.textContent = 'Copied';
      btn.classList.add('done');
    }, function () {
      btn.textContent = 'Failed';
    }).then(function () {
      setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('done'); }, 1500);
    });
  });

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'n') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'p') { e.preventDefault(); prev(); }
    else if (k === 'Home') { e.preventDefault(); go(0); }
    else if (k === 'End') { e.preventDefault(); go(TOTAL - 1); }
    else if (k === 'f' || k === 'F') { e.preventDefault(); toggleFullscreen(); }
    else if (k === 's' || k === 'S') { e.preventDefault(); toggleSidebar(); }
    else if (k === 'Escape') { closeMobileNav(); }
  });

  /* ---------- touch swipe ---------- */
  var touch = null;
  stage.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1 || e.target.closest('pre, code, table, .table-wrap, .code')) { touch = null; return; }
    touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (!touch) return;
    var dx = e.changedTouches[0].clientX - touch.x;
    var dy = e.changedTouches[0].clientY - touch.y;
    touch = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) next(); else prev(); }
  }, { passive: true });

  /* ---------- wiring ---------- */
  $('#prev').addEventListener('click', prev);
  $('#next').addEventListener('click', next);
  $('#toggle-sidebar').addEventListener('click', toggleSidebar);
  $('#toggle-fs').addEventListener('click', toggleFullscreen);
  $('#scrim').addEventListener('click', closeMobileNav);
  window.addEventListener('hashchange', function () { show(indexFromHash()); });

  var saved = null;
  try { saved = localStorage.getItem(STORE_KEY); } catch (e) { /* ignore */ }
  if (saved === '0') setSidebar(false, false);

  buildNav();
  var start = indexFromHash();
  if (location.hash !== '#' + (start + 1)) history.replaceState(null, '', '#' + (start + 1));
  show(start);
})();
