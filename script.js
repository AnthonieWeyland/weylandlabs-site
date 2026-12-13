/* WeylandLabs site script. Author: Anthonie Weyland */
(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal sections as they scroll into view
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Animated background
  var canvas = document.getElementById('bg');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var mode = document.body.classList.contains('forge') ? 'forge' : 'network';
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W, H, pts = [], mouse = { x: -9999, y: -9999 }, running = true;

  function size() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function seed() {
    pts = [];
    var n = mode === 'network'
      ? Math.round(Math.min(110, (W * H) / 14000))
      : Math.round(Math.min(90, (W * H) / 16000));
    for (var i = 0; i < n; i++) pts.push(make(true));
  }

  function make(initial) {
    if (mode === 'network') {
      return {
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.8,
        c: Math.random() < 0.5 ? '14,165,233' : '34,211,238'
      };
    }
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H : H + 10,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(Math.random() * 0.6 + 0.25),
      r: Math.random() * 1.8 + 0.6,
      life: Math.random(),
      c: Math.random() < 0.8 ? '217,119,6' : '125,191,174'
    };
  }

  function drawNetwork() {
    var link = Math.min(150, W / 7);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      var dxm = p.x - mouse.x, dym = p.y - mouse.y, dm = Math.sqrt(dxm * dxm + dym * dym);
      if (dm < 180) { p.x += dxm / dm * 0.6; p.y += dym / dm * 0.6; }
      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < link) {
          ctx.strokeStyle = 'rgba(34,211,238,' + (0.18 * (1 - d / link)).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + p.c + ',0.9)';
      ctx.shadowColor = 'rgba(' + p.c + ',0.9)'; ctx.shadowBlur = 8;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function drawForge() {
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx + Math.sin((p.y + i) / 60) * 0.15; p.y += p.vy;
      p.life += 0.002;
      if (p.y < -10) pts[i] = p = make(false);
      var a = Math.max(0, Math.min(1, p.y / H)) * 0.9;
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + p.c + ',' + a.toFixed(3) + ')';
      ctx.shadowColor = 'rgba(' + p.c + ',1)'; ctx.shadowBlur = 12;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    mode === 'network' ? drawNetwork() : drawForge();
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', size);
  window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  document.addEventListener('visibilitychange', function () {
    running = !document.hidden && !reduce;
    if (running) requestAnimationFrame(frame);
  });

  size();
  if (reduce) {
    // one still frame, no motion
    ctx.clearRect(0, 0, W, H);
    mode === 'network' ? drawNetwork() : drawForge();
    running = false;
  } else {
    requestAnimationFrame(frame);
  }
})();

/* Techniques layer. Author: Anthonie Weyland */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress (0 to 1) for pinned and sticky sections
  var prog = Array.prototype.slice.call(document.querySelectorAll('[data-progress]'));
  function update() {
    var vh = window.innerHeight;
    prog.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var span = el.classList.contains('stmt') ? r.height + vh : Math.max(1, r.height - vh);
      var start = el.classList.contains('stmt') ? vh : 0;
      var p = (start - r.top) / span;
      el.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(4));
    });
  }
  if (!reduce && prog.length) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(function () { update(); ticking = false; }); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  } else {
    prog.forEach(function (el) { el.style.setProperty('--p', 1); });
  }

  // Lists brighten the item nearest the middle of the screen
  var hl = document.querySelectorAll('.hl-list > li');
  if (hl.length && 'IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle('active', e.isIntersecting); });
    }, { rootMargin: '-35% 0px -35% 0px' });
    hl.forEach(function (li) { io.observe(li); });
  }

  // Soft spotlight that follows the pointer on cards
  document.addEventListener('pointermove', function (e) {
    var t = e.target.closest && e.target.closest('.card, .roadmap li');
    if (!t) return;
    var r = t.getBoundingClientRect();
    t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    t.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });

  // Page curtain between our own pages
  var curtain = document.querySelector('.curtain');
  if (curtain && !reduce) {
    curtain.classList.add('cover');
    setTimeout(function () { curtain.classList.remove('cover'); }, 1500);
    window.addEventListener('pageshow', function () {
      requestAnimationFrame(function () {
        curtain.classList.add('leave');
        setTimeout(function () { curtain.classList.remove('cover', 'leave'); }, 600);
      });
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.protocol.indexOf('http') !== 0 && url.protocol !== 'file:') return;
      if (url.pathname === location.pathname) return;
      if (!/\.html$|\/$/.test(url.pathname)) return;
      e.preventDefault();
      curtain.classList.remove('leave');
      void curtain.offsetWidth;
      curtain.classList.add('cover');
      setTimeout(function () { location.href = url.href; }, 520);
    });
  }
})();

/* Interface layer v9: decode text, boot sequence, HUD rail, wordmark, cursor ring,
   dossier Wings, briefing card. Author: Anthonie Weyland */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var forge = document.body.classList.contains('forge');
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var mark = 'images/weylandlabs-mark.png';
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; }

  /* 1. Braille-to-text decode: labels resolve from Braille cells into words */
  var CELLS = '⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚⠅⠇⠍⠝⠕⠏⠟⠗⠎⠞⠥⠧⠺⠭⠽⠵';
  function decode(node, dur) {
    if (reduce || node.__dec) return;
    var texts = [], w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null), t;
    while ((t = w.nextNode())) if (t.nodeValue.trim()) texts.push({ n: t, v: t.nodeValue });
    if (!texts.length) return;
    node.__dec = true;
    var sr = el('span', 'wl-sr'); sr.textContent = node.textContent.trim();
    var hide = el('span'); hide.setAttribute('aria-hidden', 'true');
    // keep screen readers on the real words while the cells animate
    node.insertBefore(sr, node.firstChild);
    var kids = Array.prototype.slice.call(node.childNodes, 1);
    kids.forEach(function (k) { hide.appendChild(k); });
    node.appendChild(hide);
    var h = node.offsetHeight; node.style.minHeight = h + 'px';
    var total = 0; texts.forEach(function (x) { total += x.v.length; });
    var start = performance.now(), offs = 0;
    texts.forEach(function (x) { x.o = offs; offs += x.v.length; x.r = []; for (var i = 0; i < x.v.length; i++) x.r.push(Math.random()); });
    (function step(now) {
      var k = Math.min(1, (now - start) / dur), done = true;
      texts.forEach(function (x) {
        var s = '';
        for (var i = 0; i < x.v.length; i++) {
          var c = x.v[i], at = ((x.o + i) / total) * 0.65 + x.r[i] * 0.35;
          if (c === ' ' || k >= at) s += c; else { done = false; s += CELLS[(Math.random() * CELLS.length) | 0]; }
        }
        x.n.nodeValue = s;
      });
      if (!done && k < 1) requestAnimationFrame(step);
      else {
        texts.forEach(function (x) { x.n.nodeValue = x.v; });
        while (hide.firstChild) node.appendChild(hide.firstChild);
        hide.remove(); sr.remove(); node.style.minHeight = ''; node.__dec = false;
      }
    })(start);
  }
  var decodeTargets = document.querySelectorAll('.label, .kicker, .bp-tag, .phase, .card .num, .pillars .n, .pin-caption');
  if (!reduce && 'IntersectionObserver' in window) {
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { decode(e.target, 900); dio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    decodeTargets.forEach(function (n) { dio.observe(n); });
    document.querySelectorAll('header.site nav a').forEach(function (a) {
      a.addEventListener('mouseenter', function () { decode(a, 450); });
      a.addEventListener('focus', function () { decode(a, 450); });
    });
  }

  /* 2. Boot sequence on the first page of a visit */
  if (!reduce && !store.get('wl-boot')) {
    store.set('wl-boot', '1');
    var steps = ['Loading charter', 'Mapping nine pillars', 'Checking three gates', 'Ready'];
    var boot = el('div', 'boot',
      '<div class="boot-frame"><img src="' + mark + '" alt="" width="64" height="52">' +
      '<p class="boot-top">' + (forge ? 'House of Legacies / Inaugural Local Forge' : 'WeylandLabs / Framework v1') + '</p>' +
      '<p class="boot-step">' + steps[0] + '</p><div class="boot-bar"><i></i></div>' +
      '<p class="boot-meta"><span>Coming Soon</span><span class="boot-pct">000</span></p>' +
      '<p class="boot-skip">Press any key to skip</p></div>');
    boot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(boot);
    var cur = document.querySelector('.curtain'); if (cur) cur.style.visibility = 'hidden';
    var bar = boot.querySelector('.boot-bar'), pct = boot.querySelector('.boot-pct'), stepEl = boot.querySelector('.boot-step');
    var b0 = performance.now(), BOOT = 1800, ended = false;
    var endBoot = function () {
      if (ended) return; ended = true;
      boot.classList.add('done');
      setTimeout(function () { boot.remove(); if (cur) cur.style.visibility = ''; }, 900);
      window.removeEventListener('keydown', endBoot); boot.removeEventListener('click', endBoot);
    };
    window.addEventListener('keydown', endBoot); boot.addEventListener('click', endBoot);
    (function tick(now) {
      if (ended) return;
      var k = Math.min(1, (now - b0) / BOOT), e = 1 - Math.pow(1 - k, 3);
      bar.style.setProperty('--b', e.toFixed(3));
      pct.textContent = ('00' + Math.round(e * 100)).slice(-3);
      var s = steps[Math.min(steps.length - 1, Math.floor(k * steps.length))];
      if (stepEl.textContent !== s) stepEl.textContent = s;
      if (k < 1) requestAnimationFrame(tick); else setTimeout(endBoot, 250);
    })(b0);
  }

  /* 3. Outline wordmark behind the hero */
  var hero = document.querySelector('.hero');
  if (hero) {
    var word = forge ? 'LEGACIES' : 'WEYLANDLABS';
    var mega = el('div', 'mega'); mega.setAttribute('aria-hidden', 'true');
    word.split('').forEach(function (c, i) { var s = el('span'); s.textContent = c; s.style.setProperty('--i', i); mega.appendChild(s); });
    hero.insertBefore(mega, hero.firstChild);
    requestAnimationFrame(function () { setTimeout(function () { mega.classList.add('in'); }, reduce ? 0 : 300); });
    if (!reduce) window.addEventListener('scroll', function () {
      var y = window.scrollY; if (y < window.innerHeight * 1.2) mega.style.setProperty('--sy', (y * 0.35).toFixed(1));
    }, { passive: true });
  }

  /* 4. HUD rail: barcode, Pacific clock and page identity on the left;
        section number and a scroll meter on the right */
  var idTop = forge ? 'House of Legacies' : 'WeylandLabs', idMid = forge ? 'Forge 01' : 'Phase 1', idEnd = forge ? 'Coming Soon' : 'Built to Endure';
  var hudL = el('div', 'hud hud-l', '<i class="hud-bars"></i><span class="hud-clock">--<b>:</b>--</span>' +
    '<span class="hud-id"><b>' + idTop + '</b><b>' + idMid + '</b>' + idEnd + '</span>');
  var hudR = el('div', 'hud hud-r', '<span class="hud-sec">00</span><span class="hud-meter"><i></i></span><span class="hud-pct">000</span>%');
  [hudL, hudR].forEach(function (h) { if (h === hudR && !document.querySelector('main .label')) return; h.setAttribute('aria-hidden', 'true'); document.body.appendChild(h); });
  var clock = hudL.querySelector('.hud-clock'), secEl = hudR.querySelector('.hud-sec'), pctEl = hudR.querySelector('.hud-pct'), meter = hudR.querySelector('.hud-meter');
  function setClock() {
    var hh = '--', mm = '--';
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: '2-digit', minute: '2-digit', hour12: false })
        .formatToParts(new Date()).forEach(function (x) { if (x.type === 'hour') hh = x.value === '24' ? '00' : x.value; if (x.type === 'minute') mm = x.value; });
    } catch (e) {}
    clock.innerHTML = hh + '<b>:</b>' + mm + '<small>PT</small>';
  }
  setClock(); setInterval(setClock, 15000);
  var labels = Array.prototype.slice.call(document.querySelectorAll('main .label'));
  var total = ('0' + labels.length).slice(-2);
  function hudScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight, sp = max > 0 ? window.scrollY / max : 0;
    pctEl.textContent = ('00' + Math.round(sp * 100)).slice(-3);
    meter.style.setProperty('--sp', sp.toFixed(3));
    var idx = 0;
    labels.forEach(function (l, i) { if (l.getBoundingClientRect().top < window.innerHeight * 0.5) idx = i + 1; });
    var txt = ('0' + idx).slice(-2) + ' / ' + total;
    if (secEl.textContent !== txt) secEl.textContent = txt;
  }
  var hudTick = false;
  window.addEventListener('scroll', function () { if (!hudTick) { hudTick = true; requestAnimationFrame(function () { hudScroll(); hudTick = false; }); } }, { passive: true });
  window.addEventListener('resize', hudScroll); hudScroll();

  /* 5. Cursor ring with corner brackets (mouse only; the normal pointer stays) */
  if (fine && !reduce) {
    var ring = el('div', 'cur'); ring.setAttribute('aria-hidden', 'true'); document.body.appendChild(ring);
    var tx = -100, ty = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      var hot = e.target.closest && e.target.closest('a, button, summary, input, textarea, select, label');
      ring.classList.toggle('on', !!hot);
    }, { passive: true });
    (function follow() {
      rx += (tx - rx) * 0.22; ry += (ty - ry) * 0.22;
      ring.style.setProperty('--cx', rx.toFixed(1) + 'px'); ring.style.setProperty('--cy', ry.toFixed(1) + 'px');
      requestAnimationFrame(follow);
    })();
  }

  /* 6. Wings as dossier folders: place each card on a shallow arc */
  document.querySelectorAll('.wings').forEach(function (list) {
    var items = list.querySelectorAll('li');
    items.forEach(function (li, i) {
      var cols = window.matchMedia('(min-width: 901px)').matches ? 3 : 1, off = cols > 1 ? (i % cols) - (cols - 1) / 2 : 0;
      li.style.setProperty('--off', off.toFixed(2));
      li.style.setProperty('--arc', (Math.abs(off) * 14).toFixed(1));
      li.style.transitionDelay = (Math.abs(off) * 0.08).toFixed(2) + 's';
    });
  });

  /* 7. Incoming briefing card: once per visit, on the two main pages only */
  var cardPages = { 'index.html': 1, '': 1, 'house-of-legacies.html': 1 };
  if (cardPages[page] && !store.get('wl-brief')) {
    var hol = page === 'house-of-legacies.html';
    var card = el('aside', 'brief-card',
      '<div class="bc-ico"><img src="' + mark + '" alt="" width="28" height="23"></div><div>' +
      '<p class="bc-k">' + (hol ? 'Inaugural Local Forge' : 'Founding Brief') + '</p>' +
      '<p class="bc-t">' + (hol ? 'Get involved' : 'Request the Founding Brief') + '</p>' +
      '<p class="bc-m"><span>Status:</span> Coming Soon</p>' +
      '<div class="bc-act"><button type="button" class="bc-no">Not now</button>' +
      '<a class="bc-yes" href="' + (hol ? 'connect.html' : 'connect.html?interest=brief') + '">' + (hol ? 'Connect' : 'Request') + '</a></div></div>');
    card.setAttribute('aria-label', hol ? 'Get involved' : 'Request the Founding Brief');
    document.body.appendChild(card);
    var shown = false;
    var show = function () {
      if (shown) return; shown = true; card.classList.add('show');
      if (window.gtag) window.gtag('event', 'brief_card_shown', { page: page });
    };
    var hide = function () {
      card.classList.remove('show'); store.set('wl-brief', '1');
      window.removeEventListener('keydown', onEsc);
    };
    var onEsc = function (e) { if (e.key === 'Escape' && shown) hide(); };
    window.addEventListener('keydown', onEsc);
    card.querySelector('.bc-no').addEventListener('click', hide);
    card.querySelector('.bc-yes').addEventListener('click', function () {
      store.set('wl-brief', '1');
      if (window.gtag) window.gtag('event', 'brief_card_click', { page: page });
    });
    setTimeout(show, 14000);
    window.addEventListener('scroll', function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max > 0.45) show();
    }, { passive: true });
  }
})();
