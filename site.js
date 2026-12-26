// Pocket Imam download page. No tracking and nothing is stored.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, rtl = root.dir === "rtl", calm = matchMedia("(prefers-reduced-motion: reduce)");

  // On GitHub Pages the newest release of the same project holds the app.
  var host = location.hostname.match(/^([^.]+)\.github\.io$/);
  if (host) {
    var repo = location.pathname.split("/")[1];
    if (!repo || /\.html$/.test(repo)) repo = location.hostname;
    $$("a[data-auto]").forEach(function (a) { a.href = "https://github.com/" + host[1] + "/" + repo + "/releases/latest/download/PocketImam.apk"; });
  }

  // The sky: Fajr, Dhuhr, Asr, Maghrib, Isha. The upper colours stay deep enough for white text.
  var SKY = [
    ["#111b3a", "#2b3767", "#80557d", "#f2ab8c", "#1c2447", "#0d1a2b"],
    ["#0b4870", "#14618a", "#2c7a99", "#d8ebdf", "#2a6b78", "#0d3b3c"],
    ["#1c4562", "#3a5c6b", "#8d673f", "#f6d290", "#5b5a4a", "#1d3a33"],
    ["#1f1743", "#532656", "#ad4239", "#fbb65f", "#4a2145", "#1a1330"],
    ["#050a1c", "#0d1635", "#1b2853", "#38437a", "#0f1838", "#060c1d"]];
  var SUN = [[.04, 1.12], [.14, .07], [.9, .26], [.97, 1.12], [1, 1.3]], MOON = [[.86, 1.2], [.86, 1.2], [.86, 1.2], [.86, 1.2], [.88, .1]], NIGHT = [.55, 0, 0, .25, 1];
  var hero = $(".hero"), dial = $("#dial"), marks = $$(".marks button"), sun = $(".sun"), moon = $(".moon"), now = 3, frame = 0;
  var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
  var mix = function (a, b, k) { return a + (b - a) * k; };

  function paint(v) {
    now = v;
    var i = Math.min(3, Math.floor(v)), k = v - i, s = k * k * (3 - 2 * k), at = Math.round(v);
    SKY[i].forEach(function (c, n) {
      var a = rgb(c), b = rgb(SKY[i + 1][n]);
      hero.style.setProperty("--s" + n, "rgb(" + a.map(function (x, j) { return Math.round(mix(x, b[j], s)); }) + ")");
    });
    hero.style.setProperty("--night", mix(NIGHT[i], NIGHT[i + 1], s).toFixed(3));
    [[sun, SUN], [moon, MOON]].forEach(function (p) {
      var x = mix(p[1][i][0], p[1][i + 1][0], k), y = mix(p[1][i][1], p[1][i + 1][1], s);
      p[0].style.left = (rtl ? 1 - x : x) * 100 + "%"; p[0].style.top = y * 100 + "%";
    });
    dial.value = v; dial.setAttribute("aria-valuetext", marks[at].textContent + ", " + marks[at].dataset.when);
    marks.forEach(function (m, n) { m.setAttribute("aria-pressed", n === at); });
    var w = $(".when"); if (w.textContent !== marks[at].dataset.when) w.textContent = marks[at].dataset.when;
  }
  function glide(to, ms) {
    cancelAnimationFrame(frame);
    if (calm.matches) return paint(to);
    var from = now, t0 = performance.now();
    (function step(t) {
      var k = Math.max(0, Math.min(1, (t - t0) / ms));
      paint(mix(from, to, k < .5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2));
      if (k < 1) frame = requestAnimationFrame(step);
    })(t0);
  }
  if (hero) {
    dial.addEventListener("input", function () { cancelAnimationFrame(frame); paint(+dial.value); });
    dial.addEventListener("keydown", function (e) {
      var d = { ArrowUp: 1, ArrowDown: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      if (d) { e.preventDefault(); glide(Math.max(0, Math.min(4, Math.round(now) + d)), 600); }
    });
    marks.forEach(function (m, n) { m.addEventListener("click", function () { glide(n, 900); }); });
    // Opens on a sky that suits the visitor's clock. It is a picture, not a prayer time.
    var h = new Date().getHours(), start = h < 4 || h >= 19 ? 4 : h < 7 ? 0 : h < 15 ? 1 : h < 17 ? 2 : 3;
    paint(start ? 0 : 1); glide(start, 2400);
    var stage = $(".stage"), phone = $(".stage .phone");
    if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
      hero.addEventListener("pointermove", function (e) {
        if (calm.matches) return;
        var b = stage.getBoundingClientRect(), f = function (n) { return Math.max(-1, Math.min(1, n)); };
        phone.style.transform = "rotateY(" + f((e.clientX - b.left - b.width / 2) / b.width) * 9 + "deg) rotateX(" + f((b.top + b.height / 2 - e.clientY) / b.height) * 6 + "deg)";
      });
      hero.addEventListener("pointerleave", function () { phone.style.transform = ""; });
    }
  }

  // The tour: choose a feature and the phone shows its screen.
  var tabs = $$("[role=tab]");
  function show(n, focus) {
    tabs.forEach(function (t, i) {
      t.setAttribute("aria-selected", i === n); t.tabIndex = i === n ? 0 : -1;
      var p = document.getElementById(t.getAttribute("aria-controls")); p.classList.toggle("on", i === n); p.setAttribute("aria-hidden", i !== n);
    });
    if (focus) tabs[n].focus();
  }
  tabs.forEach(function (t, n) {
    t.addEventListener("click", function () { show(n); });
    t.addEventListener("keydown", function (e) {
      var d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      if (d) { e.preventDefault(); show((n + d + tabs.length) % tabs.length, true); }
    });
  });
  if (tabs.length) show(0);

  // The counter. Nothing is saved.
  var ring = $(".beads"), count = 0, goal = 33, set = $$(".phrases button");
  if (ring) {
    var draw = function () {
      $(".count").textContent = count; $(".goal").textContent = "/ " + goal;
      $$("circle", ring).forEach(function (c, i) { c.classList.toggle("on", i < count); });
      ring.classList.toggle("full", count === goal);
    };
    var build = function () {
      ring.innerHTML = "";
      for (var i = 0; i < goal; i++) {
        var a = (rtl ? -1 : 1) * i / goal * 2 * Math.PI - Math.PI / 2, c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("cx", (200 + 176 * Math.cos(a)).toFixed(1)); c.setAttribute("cy", (200 + 176 * Math.sin(a)).toFixed(1)); c.setAttribute("r", 12.5); ring.appendChild(c);
      }
      count = 0; draw();
    };
    $(".tap").addEventListener("click", function () { count = count >= goal ? 1 : count + 1; draw(); if (navigator.vibrate) navigator.vibrate(count === goal ? 40 : 8); });
    $(".reset").addEventListener("click", function () { count = 0; draw(); });
    set.forEach(function (b) {
      b.addEventListener("click", function () {
        set.forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        $(".phrase").textContent = b.dataset.ar; goal = +b.dataset.goal; build();
      });
    });
    build();
  }

  var copy = $(".copy");
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener("click", function () {
      navigator.clipboard.writeText($(".upi").textContent).then(function () {
        copy.textContent = copy.dataset.done; setTimeout(function () { copy.textContent = copy.dataset.copy; }, 1800);
      }, function () {});
    });
  }
})();
