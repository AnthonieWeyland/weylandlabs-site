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
