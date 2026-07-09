/* ============================================================
   BRAWLEY — landing interactions
   - hero headline tilt + cursor-reactive floating chips
   - scroll-driven marquee
   - story section: scattered tasks converge into a plan,
     background word crossfades, checkmarks tick on
   Reduced-motion users get the resolved static layout (CSS).
   ============================================================ */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var lines = q('[data-mline]').map(function (el) {
    return { el: el, dir: parseFloat(el.getAttribute('data-mline')), wrap: el.parentElement };
  });
  var floats = q('[data-float]').map(function (el) {
    return {
      el: el, wrap: el.parentElement,
      depth: parseFloat(el.getAttribute('data-depth') || '1'),
      amp: parseFloat(el.getAttribute('data-amp') || '10'),
      ph: parseFloat(el.getAttribute('data-ph') || '0'),
      spd: parseFloat(el.getAttribute('data-spd') || '1')
    };
  });
  var scatter = q('[data-scatter]').map(function (el) {
    var p = el.getAttribute('data-scatter').split(',').map(Number);
    return { el: el, x: p[0], y: p[1], r: p[2] };
  });
  var checks = q('[data-check]');
  var story = document.querySelector('[data-story]');
  var wordA = document.querySelector('[data-word-a]');
  var wordB = document.querySelector('[data-word-b]');
  var tilt = document.querySelector('[data-tilt]');

  // Download buttons are placeholders until real files are wired up.
  q('[data-os]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (b.getAttribute('href') === '#') e.preventDefault();
    });
  });

  // Scroll-reveal: each [data-reveal] section fades + rises in as it enters view.
  var reveals = q('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  if (reduce) return; // CSS already paints the resolved state

  var mx = 0, my = 0, tmx = 0, tmy = 0, curX = -9999, curY = -9999;
  window.addEventListener('mousemove', function (e) {
    tmx = e.clientX / window.innerWidth - 0.5;
    tmy = e.clientY / window.innerHeight - 0.5;
    curX = e.clientX; curY = e.clientY;
  }, { passive: true });

  function loop() {
    var vh = window.innerHeight;
    var narrow = window.innerWidth < 1100;
    var t = performance.now() / 1000;
    mx += (tmx - mx) * 0.07;
    my += (tmy - my) * 0.07;

    // hero headline tilt
    if (tilt) {
      tilt.style.transform = 'perspective(900px) rotateY(' + (mx * 5) + 'deg) rotateX(' + (-my * 4) + 'deg)';
    }

    // floating chips: drift + parallax + cursor repel
    for (var i = 0; i < floats.length; i++) {
      var f = floats[i];
      if (narrow) continue;
      var r = f.wrap.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = cx - curX, dy = cy - curY;
      var d = Math.hypot(dx, dy) || 1;
      var push = d < 240 ? (1 - d / 240) * 52 : 0;
      var px = (dx / d) * push, py = (dy / d) * push;
      var fx = Math.sin(t * 0.5 * f.spd + f.ph) * f.amp + mx * -42 * f.depth + px;
      var fy = Math.cos(t * 0.43 * f.spd + f.ph * 1.7) * f.amp * 0.8 + my * -32 * f.depth + py;
      var rot = Math.sin(t * 0.3 + f.ph) * 2.5;
      f.el.style.transform = 'translate3d(' + fx + 'px,' + fy + 'px,0) rotate(' + rot + 'deg)';
    }

    // scroll marquee (moves with scroll only)
    for (var j = 0; j < lines.length; j++) {
      var L = lines[j];
      var lr = L.wrap.getBoundingClientRect();
      if (lr.bottom < 0 || lr.top > vh) continue;
      var x = (vh - lr.top) * 0.28 * L.dir;
      L.el.style.transform = 'translate3d(' + x + 'px,0,0)';
    }

    // story: chaos -> order
    if (story) {
      var sr = story.getBoundingClientRect();
      var total = sr.height - vh;
      var p = Math.min(1, Math.max(0, -sr.top / total));
      var e = p * p * (3 - 2 * p);
      var k = 1 - e;
      for (var s = 0; s < scatter.length; s++) {
        var c = scatter[s];
        c.el.style.transform = 'translate3d(' + (c.x * k) + 'px,' + (c.y * k) + 'px,0) rotate(' + (c.r * k) + 'deg)';
      }
      for (var ch = 0; ch < checks.length; ch++) {
        checks[ch].style.opacity = Math.min(1, Math.max(0, (p - 0.72 - ch * 0.045) * 10));
      }
      var fade = Math.min(1, Math.max(0, (p - 0.35) / 0.2));
      if (wordA) wordA.style.opacity = 1 - fade;
      if (wordB) wordB.style.opacity = fade;
    }

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
