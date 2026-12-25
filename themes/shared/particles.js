// Bộ máy hạt rơi dùng chung cho mọi theme (tuyết, cánh hoa…).
// Theme chỉ truyền cấu hình qua GameThemes.registerEffect(id, api => api.particles({...})).
(function () {
  "use strict";

  function rand(a, b) { return a + Math.random() * (b - a); }

  function create(cfg) {
    var canvas = null, ctx = null, raf = 0, last = 0, W = 0, H = 0, dpr = 1;
    var items = [];
    var lightMq = window.matchMedia("(prefers-color-scheme: light)");
    var reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    var running = false;

    function palette() {
      var c = cfg.colors || {};
      return (lightMq.matches ? c.light : c.dark) || c.dark || ["#fff"];
    }

    function spawn(anywhere) {
      var size = rand(cfg.size[0], cfg.size[1]);
      var depth = (size - cfg.size[0]) / Math.max(cfg.size[1] - cfg.size[0], 0.001); // hạt to = gần = rơi nhanh
      return {
        x: rand(0, W), y: anywhere ? rand(-H * 0.1, H) : rand(-40, -10),
        size: size,
        vy: cfg.speed[0] + depth * (cfg.speed[1] - cfg.speed[0]),
        sway: rand(0, Math.PI * 2), swaySpeed: rand(0.4, 1.2), swayAmp: rand(6, cfg.sway || 22),
        rot: rand(0, Math.PI * 2), vr: rand(-1.4, 1.4),
        alpha: rand(cfg.opacity[0], cfg.opacity[1]),
        color: Math.floor(Math.random() * 16)
      };
    }

    function resize() {
      var w = window.innerWidth, h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (W && w !== W) items.forEach(function (p) { p.x = p.x / W * w; });
      W = w; H = h;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.round(Math.min(cfg.maxCount || 120, W * H / (cfg.areaPerItem || 9000)));
      while (items.length < want) items.push(spawn(true));
      items.length = Math.min(items.length, want);
    }

    function drawFlake(p) {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    function drawCrystal(p) { // bông tuyết 6 cánh cho hạt lớn
      var r = p.size * 1.9;
      ctx.lineWidth = Math.max(1, p.size * 0.32); ctx.lineCap = "round";
      ctx.beginPath();
      for (var i = 0; i < 3; i++) {
        var a = i * Math.PI / 3, cx = Math.cos(a) * r, cy = Math.sin(a) * r;
        ctx.moveTo(-cx, -cy); ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
    function drawPetal(p) {
      var s = p.size;
      ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.sway))); // lật nhẹ khi rơi
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.95, -s * 0.6, s * 0.8, s * 0.7, 0, s);
      ctx.bezierCurveTo(-s * 0.8, s * 0.7, -s * 0.95, -s * 0.6, 0, -s);
      ctx.fill();
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min((now - last) / 1000, 0.05); last = now;
      var colors = palette();
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < items.length; i++) {
        var p = items[i];
        p.sway += p.swaySpeed * dt;
        p.y += p.vy * dt;
        p.x += Math.cos(p.sway) * p.swayAmp * dt + (cfg.wind || 0) * dt;
        p.rot += p.vr * dt;
        if (p.y > H + 20 || p.x < -30 || p.x > W + 30) { items[i] = p = spawn(false); if (p.x < 0 || p.x > W) p.x = rand(0, W); }
        var color = colors[p.color % colors.length];
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = color; ctx.strokeStyle = color;
        if (cfg.shape === "petal") { ctx.rotate(p.rot); drawPetal(p); }
        else if (p.size > (cfg.crystalFrom || 99)) { ctx.rotate(p.rot * 0.4); drawCrystal(p); }
        else drawFlake(p);
        ctx.restore();
      }
    }

    function onVisibility() {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else if (running && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }

    function start() {
      if (running || reduceMq.matches) return;
      canvas = document.createElement("canvas");
      canvas.className = "theme-fx";
      canvas.setAttribute("aria-hidden", "true");
      ctx = canvas.getContext("2d");
      if (!ctx) { canvas = null; return; }
      document.body.appendChild(canvas);
      running = true; items = []; W = 0;
      resize();
      window.addEventListener("resize", resize);
      document.addEventListener("visibilitychange", onVisibility);
      last = performance.now();
      if (!document.hidden) raf = requestAnimationFrame(frame);
    }

    function stop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf); raf = 0;
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      canvas = ctx = null; items = [];
    }

    return { start: start, stop: stop };
  }

  window.ThemeParticles = { create: create };
})();
