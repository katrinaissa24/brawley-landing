/* ============================================================
   BRAWLEY — live app demo
   Scales the fixed 2000×1301 canvas to fill the product frame,
   then autoplays a fake cursor that "clicks" Today → Insights →
   Inbox on a loop. The demo is also INTERACTIVE: hover it and the
   autoplay pauses so you can click the sidebar (Inbox / Today /
   Insights) yourself; leave and it resumes. Reduced-motion users
   get a static Today view (still clickable), with no cursor.
   ============================================================ */
(function () {
  var root = document.querySelector('[data-appdemo]');
  if (!root) return;

  var canvas = root.querySelector('[data-canvas]');
  var cursor = root.querySelector('[data-cursor]');
  var BASE_W = 2000;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scale the canvas so its 2000px width fills the frame (downscaling → crisp).
  function fit() { canvas.style.transform = 'scale(' + (root.clientWidth / BASE_W) + ')'; }
  fit();
  if (window.ResizeObserver) { new ResizeObserver(fit).observe(root); }
  window.addEventListener('resize', fit);

  var navRows = {}, views = {};
  root.querySelectorAll('[data-nav]').forEach(function (el) { navRows[el.getAttribute('data-nav')] = el; });
  root.querySelectorAll('[data-view]').forEach(function (el) { views[el.getAttribute('data-view')] = el; });

  var seq = ['insights', 'inbox', 'today'];
  var CLICKABLE = ['inbox', 'today', 'insights'];
  var i = 0;
  var TRAVEL = 780, DWELL = 5000;
  var playing = false, timers = [], resumeT = null;

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function setActive(name) {
    if (!views[name]) return;
    Object.keys(navRows).forEach(function (k) { navRows[k].classList.toggle('is-active', k === name); });
    Object.keys(views).forEach(function (k) { views[k].classList.toggle('is-live', k === name); });
    if (name === 'insights') { // restart the chart enter-animations
      root.classList.remove('anim-ins'); void root.offsetWidth; root.classList.add('anim-ins');
    }
  }

  // ---- user interactivity: click the sidebar to navigate ----
  CLICKABLE.forEach(function (name) {
    var row = navRows[name];
    if (!row) return;
    row.classList.add('is-clickable');
    row.addEventListener('click', function () {
      stopAutoplay();
      setActive(name);
      var idx = seq.indexOf(name);
      i = idx < 0 ? 0 : idx;
    });
  });

  // Reduced motion: static Today, no cursor — but still clickable above.
  if (reduce) { setActive('today'); cursor.style.display = 'none'; return; }

  // Centre of an element in the canvas' own (pre-scale) coords.
  function centerOf(el) {
    var cr = canvas.getBoundingClientRect(), er = el.getBoundingClientRect(), s = cr.width / BASE_W;
    return { x: (er.left - cr.left) / s + er.width / s / 2, y: (er.top - cr.top) / s + er.height / s / 2 };
  }
  function moveCursorTo(el) { var c = centerOf(el); cursor.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px)'; }
  function clickPulse() { cursor.classList.remove('is-click'); void cursor.offsetWidth; cursor.classList.add('is-click'); }

  function beat() {
    if (!playing) return;
    var name = seq[i];
    var row = navRows[name];
    moveCursorTo(row);
    later(function () {
      if (!playing) return;
      clickPulse();
      row.classList.add('is-press');
      later(function () { row.classList.remove('is-press'); }, 200);
      setActive(name);
    }, TRAVEL);
    i = (i + 1) % seq.length;
    later(beat, DWELL);
  }

  function startAutoplay() {
    if (playing) return;
    playing = true;
    cursor.style.display = '';
    later(function () { moveCursorTo(navRows[seq[i]]); }, 60);
    later(beat, 900);
  }
  function stopAutoplay() {
    playing = false;
    clearTimers();
    cursor.style.display = 'none';
  }

  // Pause while the user is engaging with the demo; resume shortly after they leave.
  root.addEventListener('pointerenter', function () { clearTimeout(resumeT); stopAutoplay(); });
  root.addEventListener('pointerleave', function () { clearTimeout(resumeT); resumeT = setTimeout(startAutoplay, 1200); });

  // kick off
  setActive('today');
  playing = true;
  later(function () { moveCursorTo(navRows.today); }, 500);
  later(beat, 1900);
})();
