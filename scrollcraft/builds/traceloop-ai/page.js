/* TraceLoop AI — page script. Bespoke behaviour only; the engine is untouched.
   The route line's self-draw is pure CSS (stroke-dashoffset against the
   engine's published --sc-p). Here: the marker that travels the path, and the
   close input, which runs the loop on sample data. */
(function () {
  'use strict';

  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var peak = document.getElementById('peak');
  var line = document.getElementById('route-line');
  var truck = document.getElementById('route-truck');
  var eta = document.getElementById('route-eta');

  if (line && peak) {
    var len = line.getTotalLength();
    line.style.setProperty('--len', String(len));

    if (RM) {
      /* reduced motion: the move resolves to its final state, no position
         change driven by scroll. The line is fully drawn, the marker is at
         the destination, the ETA is up. */
      line.classList.add('route--done');
      if (truck) truck.setAttribute('transform', 'translate(1130 76)');
    } else {
      var raf = 0;
      function drive() {
        var p = parseFloat(peak.style.getPropertyValue('--sc-p')) || 0;
        if (truck) {
          var pt = line.getPointAtLength(p * len);
          truck.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
        }
        raf = requestAnimationFrame(drive);
      }
      raf = requestAnimationFrame(drive);
    }
  }

  /* the close: an actual input that runs the loop, on labelled sample data */
  var form = document.getElementById('run-form');
  var input = document.getElementById('load-input');
  var btn = document.getElementById('run-btn');
  var out = document.getElementById('run-out');

  if (form && input && out) {
    var stages = [
      'Load queued. Watching Gmail for requests.',
      'Check-in sent on Telegram. Waiting for a reply.',
      'Reply parsed. ETA 45 min.',
      'ETA written to the sheet. Draft saved to Gmail.',
      'Awaiting human sign-off.'
    ];
    var timer = 0;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (timer) return;
      var id = input.value.trim() || 'TRL-2241';
      btn.disabled = true;
      var i = 0;
      out.innerHTML = '<b>' + id + '</b> · chasing';
      timer = setInterval(function () {
        i++;
        if (i >= stages.length) {
          clearInterval(timer);
          timer = 0;
          btn.disabled = false;
          out.innerHTML = '<b>' + id + '</b> · ' + stages[stages.length - 1];
          return;
        }
        out.innerHTML = '<b>' + id + '</b> · ' + stages[i];
      }, 850);
    });
  }
})();
