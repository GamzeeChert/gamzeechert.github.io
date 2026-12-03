(function () {
  'use strict';

  var SEQ = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'tap', 'tap'];
  var STEP_TIMEOUT = 3000;
  var EFFECT_DURATION = 7000;
  var FADE_MS = 600;

  var idx = 0;
  var resetTimer = null;

  function reset() {
    idx = 0;
    if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
  }

  function armTimeout() {
    if (resetTimer) clearTimeout(resetTimer);
    resetTimer = setTimeout(reset, STEP_TIMEOUT);
  }

  function advance(action) {
    if (action === SEQ[idx]) {
      idx++;
      armTimeout();
      if (idx === SEQ.length) {
        reset();
        launchMatrix();
      }
    } else {
      idx = (action === 'up') ? 1 : 0;
      if (idx > 0) armTimeout();
      else if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
    }
  }

  /* PC */
  var KEY_MAP = {
    38: 'up',    40: 'down',
    37: 'left',  39: 'right',
    66: 'tap',   65: 'tap'  // B, A
  };

  document.addEventListener('keydown', function (e) {
    var a = KEY_MAP[e.keyCode];
    if (a) advance(a);
    else reset();
  });

  /* PHONE */
  var touchStart = null;

  document.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { touchStart = null; return; }
    var t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY, time: Date.now() };
  }, { passive: true });

  document.addEventListener('touchcancel', function () {
    touchStart = null;
  }, { passive: true });

  document.addEventListener('touchend', function (e) {
    if (!touchStart) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - touchStart.x;
    var dy = t.clientY - touchStart.y;
    var dt = Date.now() - touchStart.time;
    var dist = Math.sqrt(dx * dx + dy * dy);
    touchStart = null;

    if (dist < 20 && dt < 300) {
      advance('tap');
      return;
    }

    if (dist >= 40) {
      if (Math.abs(dx) > Math.abs(dy)) {
        advance(dx > 0 ? 'right' : 'left');
      } else {
        advance(dy > 0 ? 'down' : 'up');
      }
    }
  }, { passive: true });

  function launchMatrix() {
    if (document.getElementById('matrix-canvas')) return;

    var c = document.createElement('canvas');
    c.id = 'matrix-canvas';
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    c.style.cssText =
      'position:fixed;top:0;left:0;width:100%;height:100%;' +
      'pointer-events:none;z-index:9997;' +
      'opacity:0;' +
      'transition:opacity ' + FADE_MS + 'ms ease;' +
      'will-change:opacity;';
    document.body.appendChild(c);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        c.style.opacity = '1';
      });
    });

    var ctx = c.getContext('2d');
    if (!ctx) { c.remove(); return; }

    var fontSize = 16;
    var cols = Math.max(1, Math.floor(c.width / fontSize));
    var drops = [];
    for (var i = 0; i < cols; i++) drops[i] = Math.random() * -100;

    var chars = 'ACDEGHMNRSTZ012678';

    var interval = setInterval(function () {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#0f0';
      ctx.font = fontSize + 'px monospace';
      for (var i = 0; i < drops.length; i++) {
        var ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(ch, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > c.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    }, 50);

    setTimeout(function () {
      clearInterval(interval);
      c.style.opacity = '0';
      setTimeout(function () {
        c.remove();
      }, FADE_MS + 50);
    }, EFFECT_DURATION - FADE_MS);
  }
})();