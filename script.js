(function () {
  var root = document.documentElement;

  /* ---------- theme ---------- */
  var stored = null;
  try { stored = localStorage.getItem('vk-theme'); } catch (e) {}
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(stored || (prefersDark ? 'dark' : 'light'));

  function setTheme(mode) {
    root.setAttribute('data-theme', mode);
    try { localStorage.setItem('vk-theme', mode); } catch (e) {}
  }

  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var menu = document.getElementById('mobileMenu');
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      var open = menu.hasAttribute('hidden');
      if (open) { menu.removeAttribute('hidden'); } else { menu.setAttribute('hidden', ''); }
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        menu.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- command palette ---------- */
  var palette = document.getElementById('palette');
  var input = document.getElementById('paletteInput');
  var list = document.getElementById('paletteList');
  var items = list ? Array.prototype.slice.call(list.querySelectorAll('a')) : [];
  var active = 0;

  function openPalette() {
    if (!palette) return;
    palette.removeAttribute('hidden');
    input.value = '';
    filter('');
    input.focus();
  }
  function closePalette() {
    if (!palette) return;
    palette.setAttribute('hidden', '');
  }
  function filter(q) {
    q = q.trim().toLowerCase();
    var shown = 0;
    items.forEach(function (a) {
      var hit = a.textContent.toLowerCase().indexOf(q) > -1;
      a.parentNode.style.display = hit ? '' : 'none';
      if (hit) shown++;
    });
    active = 0;
    highlight();
    if (!shown) { /* nothing to highlight */ }
  }
  function highlight() {
    items.forEach(function (a) { a.classList.remove('active'); });
    var visible = items.filter(function (a) { return a.parentNode.style.display !== 'none'; });
    if (visible[active]) visible[active].classList.add('active');
  }
  function visibleItems() {
    return items.filter(function (a) { return a.parentNode.style.display !== 'none'; });
  }

  var openBtn = document.getElementById('openPalette');
  var floatBtn = document.getElementById('floatSearch');
  if (openBtn) openBtn.addEventListener('click', openPalette);
  if (floatBtn) floatBtn.addEventListener('click', openPalette);

  if (palette) {
    palette.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close') || e.target.closest('[data-close]')) closePalette();
    });
    if (input) {
      input.addEventListener('input', function () { filter(input.value); });
      input.addEventListener('keydown', function (e) {
        var vis = visibleItems();
        if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(active + 1, vis.length - 1); highlight(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(active - 1, 0); highlight(); }
        else if (e.key === 'Enter') {
          e.preventDefault();
          if (vis[active]) { var href = vis[active].getAttribute('href'); closePalette(); if (href) window.location.href = href; }
        } else if (e.key === 'Escape') { closePalette(); }
      });
    }
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (palette.hasAttribute('hidden')) openPalette(); else closePalette();
      } else if (e.key === 'Escape' && !palette.hasAttribute('hidden')) {
        closePalette();
      }
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    reveals.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      reveals.forEach(function (el) { el.classList.add('in'); });
    }, 1500);
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }
})();
