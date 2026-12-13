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

/* Interface layer v9: decode text, HUD rail, wordmark,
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

/* Interface layer v10: live music engine, sound button, Enter screen, labelled pointer.
   All music is composed here in code and played by the browser; no recordings are used.
   Author: Anthonie Weyland */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var forge = document.body.classList.contains('forge');
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var mark = 'images/weylandlabs-mark.png';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; }

  /* ---------- 1. Music engine (Web Audio) ---------- */
  var Snd = (function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    var ctx, master, music, sfx, verb, delay, analyser, data, timer, air;
    var on = false, nextChord = 0, chordIx = 0, nextStep = 0, step = 0, listeners = [];
    var VOL = 0.7, BEAT = 1.0, CHORD = 8 * BEAT;
    var shift = forge ? -2 : 0;  // House of Legacies pages play a step lower and warmer
    // Four-chord cycle: D minor 9, B-flat major 9, F major 9, C add 9 (MIDI note numbers)
    var CHORDS = [
      { bass: 38, pad: [57, 60, 64, 65], tune: [62, 64, 65, 69, 72, 74, 76] },
      { bass: 34, pad: [53, 57, 60, 62], tune: [62, 65, 67, 69, 72, 74] },
      { bass: 41, pad: [57, 60, 64, 67], tune: [60, 64, 65, 67, 69, 72, 76] },
      { bass: 36, pad: [55, 60, 62, 64], tune: [60, 62, 64, 67, 69, 72, 74] }
    ];
    function hz(n) { return 440 * Math.pow(2, (n + shift - 69) / 12); }
    function impulse(sec, decay) {
      var len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) { var d = b.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
      return b;
    }
    function build() {
      if (ctx || !AC) return !!ctx;
      ctx = new AC();
      var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = 0.02; comp.release.value = 0.4;
      analyser = ctx.createAnalyser(); analyser.fftSize = 64; analyser.smoothingTimeConstant = 0.85; data = new Uint8Array(analyser.frequencyBinCount);
      master = ctx.createGain(); master.gain.value = 0;
      master.connect(comp); comp.connect(analyser); analyser.connect(ctx.destination);
      music = ctx.createGain(); music.gain.value = 1; music.connect(master);
      sfx = ctx.createGain(); sfx.gain.value = 0.6; sfx.connect(master);
      verb = ctx.createConvolver(); verb.buffer = impulse(4, 2.4);
      var vg = ctx.createGain(); vg.gain.value = 0.5; verb.connect(vg); vg.connect(music);
      delay = ctx.createDelay(2); delay.delayTime.value = 0.75 * BEAT;
      var fb = ctx.createGain(); fb.gain.value = 0.38;
      var dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = forge ? 1800 : 2600;
      delay.connect(dlp); dlp.connect(fb); fb.connect(delay); dlp.connect(music); dlp.connect(verb);
      // soft air: filtered noise that breathes slowly
      var nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0);
      for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      air = ctx.createBufferSource(); air.buffer = nb; air.loop = true;
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = forge ? 3200 : 5200; bp.Q.value = 0.6;
      var ag = ctx.createGain(); ag.gain.value = 0.006;
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 0.004;
      lfo.connect(lg); lg.connect(ag.gain); air.connect(bp); bp.connect(ag); ag.connect(music); air.start(); lfo.start();
      document.addEventListener('visibilitychange', function () {
        if (!ctx) return;
        if (document.hidden) ctx.suspend(); else if (on) ctx.resume();
      });
      return true;
    }
    function pad(t, notes) {
      notes.forEach(function (n, k) {
        var g = ctx.createGain(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        f.type = 'lowpass'; f.Q.value = 0.7;
        f.frequency.setValueAtTime(forge ? 500 : 700, t);
        f.frequency.linearRampToValueAtTime(forge ? 1100 : 1700, t + CHORD * 0.55);
        f.frequency.linearRampToValueAtTime(forge ? 600 : 800, t + CHORD + 3);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.03, t + 2.5);
        g.gain.setValueAtTime(0.03, t + CHORD - 0.5);
        g.gain.linearRampToValueAtTime(0.0001, t + CHORD + 3);
        [-7, 7].forEach(function (cents) {
          var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = cents;
          o.connect(f); o.start(t); o.stop(t + CHORD + 3.2);
        });
        f.connect(g);
        if (p) { p.pan.value = (k % 2 ? 1 : -1) * 0.35; g.connect(p); p.connect(music); p.connect(verb); }
        else { g.connect(music); g.connect(verb); }
      });
    }
    function bass(t, n) {
      var g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 1.2);
      g.gain.setValueAtTime(0.14, t + CHORD - 1); g.gain.linearRampToValueAtTime(0.0001, t + CHORD + 1.5);
      ['sine', 'triangle'].forEach(function (type, k) {
        var o = ctx.createOscillator(); o.type = type; o.frequency.value = hz(n) * (k ? 2 : 1);
        o.connect(f); o.start(t); o.stop(t + CHORD + 1.6);
      });
      f.connect(g); g.connect(music);
    }
    function bell(t, n, lvl) {
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(lvl, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      [[1, 'triangle', 1], [2, 'sine', 0.35], [forge ? 3 : 4, 'sine', 0.12]].forEach(function (pp) {
        var o = ctx.createOscillator(), og = ctx.createGain(); o.type = pp[1]; o.frequency.value = hz(n) * pp[0]; og.gain.value = pp[2];
        o.connect(og); og.connect(g); o.start(t); o.stop(t + 2.3);
      });
      g.connect(music); g.connect(delay); g.connect(verb);
    }
    function pulse(t, lvl) {
      var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.35);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(lvl, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g); g.connect(music); o.start(t); o.stop(t + 0.55);
    }
    function schedule() {
      var ahead = ctx.currentTime + 1.5;
      while (nextChord < ahead) {
        var c = CHORDS[chordIx % CHORDS.length];
        pad(nextChord, c.pad); bass(nextChord, c.bass);
        nextChord += CHORD; chordIx++;
      }
      while (nextStep < ahead) {
        var cur = CHORDS[Math.floor(step / 16) % CHORDS.length], pos = step % 16;
        // a heartbeat on beats 1 and 3 of each bar (soft "lub-dub")
        if (pos % 8 === 0) { pulse(nextStep, 0.09); pulse(nextStep + 0.22, 0.05); }
        // a sparse bell tune that changes every visit
        var chance = pos % 4 === 0 ? 0.55 : 0.22;
        if (Math.random() < chance) bell(nextStep, cur.tune[(Math.random() * cur.tune.length) | 0], pos % 4 === 0 ? 0.05 : 0.03);
        nextStep += BEAT / 2; step++;
      }
    }
    function emit() { listeners.forEach(function (f) { f(on, ctx && ctx.state === 'running'); }); }
    function start() {
      if (!build()) return false;
      on = true; ls('wl-sound', 'on');
      var go = function () {
        var t = ctx.currentTime + 0.1;
        if (!timer) { nextChord = t; nextStep = t; chordIx = 0; step = 0; schedule(); timer = setInterval(schedule, 250); }
        master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(VOL, t, 1.4);
        emit();
      };
      if (ctx.state !== 'running') ctx.resume().then(go, emit); else go();
      return true;
    }
    function stop() {
      on = false; ls('wl-sound', 'off');
      if (ctx) {
        var t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(0, t, 0.35);
        setTimeout(function () { if (!on) { clearInterval(timer); timer = null; ctx.suspend(); emit(); } }, 1600);
      }
      emit();
    }
    function blip(f1, f2, dur, lvl, type) {
      if (!on || !ctx || ctx.state !== 'running') return;
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine';
      o.frequency.setValueAtTime(f1, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(lvl, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(sfx); o.start(t); o.stop(t + dur + 0.02);
    }
    function whoosh() {
      if (!ctx) return;
      var t = ctx.currentTime, b = ctx.createBuffer(1, ctx.sampleRate * 1.6, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b;
      f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(4000, t + 1.2);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      s.connect(f); f.connect(g); g.connect(sfx); g.connect(verb); s.start(t);
    }
    return {
      ok: !!AC, start: start, stop: stop, isOn: function () { return on; },
      running: function () { return !!ctx && ctx.state === 'running' && on; },
      level: function () { if (!analyser) return null; analyser.getByteFrequencyData(data); return data; },
      onChange: function (f) { listeners.push(f); },
      hover: function () { blip(2200, 0, 0.035, 0.02); },
      click: function () { blip(880, 0, 0.06, 0.05, 'triangle'); setTimeout(function () { blip(1320, 0, 0.08, 0.04, 'triangle'); }, 55); },
      enter: function () { whoosh(); blip(440, 880, 0.9, 0.06, 'triangle'); }
    };
  })();
  window.WLSound = Snd;

  /* ---------- 2. Sound button in the header, with live bars ---------- */
  var head = document.querySelector('header.site .wrap');
  var sndBtn = null;
  if (Snd.ok && head) {
    sndBtn = el('button', 'snd', '<span class="snd-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="snd-t">Sound off</span>');
    sndBtn.type = 'button'; sndBtn.setAttribute('aria-pressed', 'false'); sndBtn.setAttribute('data-tip', 'Music');
    var logo = head.querySelector('.logo');
    head.insertBefore(sndBtn, logo ? logo.nextSibling : head.firstChild);
    var bars = sndBtn.querySelectorAll('.snd-bars i'), sndTxt = sndBtn.querySelector('.snd-t');
    var paint = function (isOn, running) {
      sndBtn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      sndBtn.classList.toggle('is-on', isOn); sndBtn.classList.toggle('is-waiting', isOn && !running);
      sndTxt.textContent = isOn ? (running ? 'Sound on' : 'Tap to play') : 'Sound off';
      sndBtn.setAttribute('data-tip', isOn ? 'Mute' : 'Play music');
    };
    Snd.onChange(paint);
    sndBtn.addEventListener('click', function () { if (Snd.isOn() && Snd.running()) Snd.stop(); else { Snd.start(); } });
    (function meter() {
      var d = Snd.running() ? Snd.level() : null;
      for (var i = 0; i < bars.length; i++) {
        var v = d ? Math.min(1, 0.15 + d[2 + i * 3] / 255 * 1.1) : 0.15;
        bars[i].style.transform = 'scaleY(' + v.toFixed(2) + ')';
      }
      requestAnimationFrame(meter);
    })();
    // returning visitors who chose music: resume on their first click or key press on this page
    if (ls('wl-sound') === 'on' && ss('wl-gate')) {
      paint(true, false);
      var resume = function (e) {
        if (e && e.target && e.target.closest && e.target.closest('.snd')) return;
        Snd.start(); ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { window.removeEventListener(ev, resume, true); });
      };
      ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { window.addEventListener(ev, resume, true); });
    }
  }

  /* ---------- 3. Enter screen (first page of each visit) ---------- */
  var gatePages = { 'thanks.html': 1, '404.html': 1 };
  if (!reduce && !ss('wl-gate') && !gatePages[page]) {
    ss('wl-gate', '1');
    var name = forge ? 'House of Legacies' : 'WeylandLabs';
    var files = forge
      ? [['Charter', 'Art. 01–05'], ['Six Wings', 'W01–W06'], ['Three Gates', 'G01–G03']]
      : [['Charter', 'Art. 01–05'], ['Nine Pillars', 'P01–P09'], ['Three Gates', 'G01–G03']];
    var fileHtml = files.map(function (f, i) {
      return '<div class="gfile gfile-' + i + '"><span class="gfile-tab">' + f[0] + '</span><div class="gfile-body">' +
        '<span class="gfile-x"></span><p class="gfile-log">' + f[1] + '<br><span class="gfile-st">Loading</span></p></div></div>';
    }).join('');
    var gate = el('div', 'gate',
      '<div class="gate-files" aria-hidden="true">' + fileHtml + '</div>' +
      '<div class="gate-core">' +
        '<img class="gate-mark" src="' + mark + '" alt="" width="72" height="58">' +
        '<p class="gate-sub" aria-hidden="true">Loading charter</p>' +
        '<div class="gate-bar" aria-hidden="true"><i></i></div>' +
        '<button type="button" class="gate-enter" data-tip="Enter" disabled><span class="gate-sq" aria-hidden="true"></span>Enter ' + name + '<span class="gate-caret" aria-hidden="true">_</span></button>' +
        '<button type="button" class="gate-quiet" data-tip="Quiet">Enter without sound</button>' +
        '<p class="gate-note">The music is made live in your browser. Turn it off any time with the Sound button.</p>' +
      '</div>' +
      '<p class="gate-foot" aria-hidden="true">' + (forge ? 'Inaugural Local Forge' : 'Planned Public Benefit Corporation') + ' · Coming Soon</p>');
    gate.setAttribute('role', 'dialog'); gate.setAttribute('aria-modal', 'true'); gate.setAttribute('aria-label', 'Welcome to ' + name);
    document.body.appendChild(gate);
    var pageEl = document.querySelector('.page'); if (pageEl) pageEl.inert = true;
    var curtain = document.querySelector('.curtain'); if (curtain) curtain.style.visibility = 'hidden';
    var enterBtn = gate.querySelector('.gate-enter'), quietBtn = gate.querySelector('.gate-quiet'), sub = gate.querySelector('.gate-sub'), gbar = gate.querySelector('.gate-bar');
    var states = gate.querySelectorAll('.gfile-st');
    var steps = ['Loading charter', 'Mapping nine pillars', 'Checking three gates', 'Ready'];
    var t0 = performance.now(), LOAD = 1700;
    (function load(now) {
      var k = Math.min(1, (now - t0) / LOAD), e = 1 - Math.pow(1 - k, 3);
      gbar.style.setProperty('--b', e.toFixed(3));
      sub.textContent = steps[Math.min(steps.length - 1, Math.floor(k * steps.length))] + (k < 1 ? '...' : '');
      states.forEach(function (s, i) { if (e > (i + 1) / (states.length + 1)) s.textContent = 'Verified'; });
      if (k < 1) requestAnimationFrame(load);
      else { enterBtn.disabled = false; gate.classList.add('ready'); enterBtn.focus({ preventScroll: true }); }
    })(t0);
    // the floating files lean toward the pointer
    gate.addEventListener('pointermove', function (e) {
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      gate.style.setProperty('--gx', x.toFixed(3)); gate.style.setProperty('--gy', y.toFixed(3));
    });
    var close = function (withSound) {
      if (gate.classList.contains('open')) return;
      if (withSound) { Snd.start(); setTimeout(Snd.enter, 60); } else if (Snd.isOn()) Snd.stop();
      if (window.gtag) window.gtag('event', withSound ? 'enter_with_sound' : 'enter_quiet', { page: page });
      gate.classList.add('open');
      if (pageEl) pageEl.inert = false;
      setTimeout(function () { gate.remove(); if (curtain) curtain.style.visibility = ''; }, 1300);
    };
    enterBtn.addEventListener('click', function () { close(true); });
    quietBtn.addEventListener('click', function () { close(false); });
    gate.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(false); }
      if (e.key === 'Tab') { // keep focus inside the two buttons
        var f = [enterBtn, quietBtn].filter(function (b) { return !b.disabled; });
        var i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    });
  }

  /* ---------- 4. Labelled pointer (mouse only) ---------- */
  if (fine && !reduce) {
    var ptr = el('div', 'ptr', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v7M12 15v7M2 12h7M15 12h7"/><circle cx="12" cy="12" r="1.4"/></svg>');
    var ring = el('div', 'ptr-ring'), tip = el('div', 'ptr-tip', '<span></span>');
    [ptr, ring, tip].forEach(function (n) { n.setAttribute('aria-hidden', 'true'); document.body.appendChild(n); });
    var tipTxt = tip.firstChild, html = document.documentElement;
    var tx = -200, ty = -200, rx = -200, ry = -200, kx = -200, ky = -200, lastHot = null;
    function labelFor(t) {
      var d = t.closest('[data-tip]'); if (d) return d.getAttribute('data-tip');
      var w = t.closest('.wings li'); if (w) { var n = Array.prototype.indexOf.call(w.parentNode.children, w) + 1; return 'File W0' + n; }
      if (t.closest('.hol-badge')) return 'Scan me';
      var a = t.closest('a[href]');
      if (a) {
        var h = a.getAttribute('href') || '';
        if (a.classList.contains('logo')) return 'Home';
        if (h.indexOf('mailto:') === 0) return 'Email';
        if (h.charAt(0) === '#') return 'Jump';
        if (h.indexOf('connect.html') > -1) return 'Connect';
        if (/^https?:/.test(h) && a.host !== location.host) return 'Visit';
        return 'Open';
      }
      var b = t.closest('button, [type=submit]');
      if (b) return (b.type === 'submit') ? 'Send' : 'Press';
      return '';
    }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!html.classList.contains('ptr-on')) { html.classList.add('ptr-on'); rx = kx = tx; ry = ky = ty; }
      var t = e.target;
      var typing = t.closest && t.closest('input, textarea, select, [contenteditable]');
      html.classList.toggle('ptr-typing', !!typing);
      var hot = t.closest && !typing ? t.closest('a, button, summary, label, [data-tip], .wings li, .hol-badge') : null;
      var lab = hot ? labelFor(t) : '';
      html.classList.toggle('ptr-hot', !!hot);
      if (lab) { if (tipTxt.textContent !== lab) tipTxt.textContent = lab; tip.classList.add('show'); } else tip.classList.remove('show');
      if (hot && hot !== lastHot && Snd.isOn()) Snd.hover();
      lastHot = hot;
    }, { passive: true });
    document.addEventListener('mouseleave', function () { html.classList.remove('ptr-on'); });
    window.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      html.classList.add('ptr-down');
      if (e.target.closest && e.target.closest('a, button')) Snd.click();
    });
    window.addEventListener('pointerup', function () { html.classList.remove('ptr-down'); });
    (function follow() {
      rx += (tx - rx) * 0.2; ry += (ty - ry) * 0.2; kx += (tx - kx) * 0.35; ky += (ty - ky) * 0.35;
      ptr.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      tip.style.transform = 'translate3d(' + kx.toFixed(1) + 'px,' + ky.toFixed(1) + 'px,0)';
      requestAnimationFrame(follow);
    })();
  }
})();
