/* ============================================================
   BRAWLEY — live app demo
   Scales the fixed 2000×1301 canvas to fill the product frame,
   then drives a fake cursor that "clicks" Today → Insights →
   Inbox on a loop, cross-fading the views. Reduced-motion users
   get a static Today view with no cursor.
   ============================================================ */
(function () {
  var root = document.querySelector('[data-appdemo]');
  if (!root) return;

  var canvas = root.querySelector('[data-canvas]');
  var cursor = root.querySelector('[data-cursor]');
  var BASE_W = 2000;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scale the canvas so its 2000px width fills the frame (downscaling → crisp).
  function fit() {
    var s = root.clientWidth / BASE_W;
    canvas.style.transform = 'scale(' + s + ')';
  }
  fit();
  if (window.ResizeObserver) { new ResizeObserver(fit).observe(root); }
  window.addEventListener('resize', fit);

  var navRows = {};
  root.querySelectorAll('[data-nav]').forEach(function (el) {
    navRows[el.getAttribute('data-nav')] = el;
  });
  var views = {};
  root.querySelectorAll('[data-view]').forEach(function (el) {
    views[el.getAttribute('data-view')] = el;
  });

  function setActive(name) {
    Object.keys(navRows).forEach(function (k) {
      navRows[k].classList.toggle('is-active', k === name);
    });
    Object.keys(views).forEach(function (k) {
      views[k].classList.toggle('is-live', k === name);
    });
    if (name === 'insights') {
      // restart the chart enter-animations each time insights appears
      root.classList.remove('anim-ins');
      void root.offsetWidth;
      root.classList.add('anim-ins');
    }
  }

  // Static fallback for reduced motion.
  if (reduce) { setActive('today'); return; }

  // Centre of an element, expressed in the canvas' own (pre-scale) coords.
  function centerOf(el) {
    var cr = canvas.getBoundingClientRect();
    var er = el.getBoundingClientRect();
    var s = cr.width / BASE_W;
    return {
      x: (er.left - cr.left) / s + er.width / s / 2,
      y: (er.top - cr.top) / s + er.height / s / 2
    };
  }
  function moveCursorTo(el) {
    var c = centerOf(el);
    cursor.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px)';
  }
  function clickPulse() {
    cursor.classList.remove('is-click');
    void cursor.offsetWidth;
    cursor.classList.add('is-click');
  }

  var seq = ['insights', 'inbox', 'today'];
  var i = 0;
  var TRAVEL = 780;   // cursor glide time (matches CSS transition)
  var DWELL = 5000;   // total time per beat

  setActive('today');

  function beat() {
    var name = seq[i];
    var row = navRows[name];
    moveCursorTo(row);
    setTimeout(function () {
      clickPulse();
      row.classList.add('is-press');
      setTimeout(function () { row.classList.remove('is-press'); }, 200);
      setActive(name);
    }, TRAVEL);
    i = (i + 1) % seq.length;
    setTimeout(beat, DWELL);
  }

  // Let the Today view settle, drift the cursor onto it, then start the loop.
  setTimeout(function () { moveCursorTo(navRows.today); }, 500);
  setTimeout(beat, 1900);
})();
