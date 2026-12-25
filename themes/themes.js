// Hệ theme theo mùa: áp theme sớm (tránh nháy màu), dựng switcher ở đáy trang,
// nạp hiệu ứng của theme đang chọn. Nạp đồng bộ trong <head> của mọi trang.
// Thêm theme mới: xem themes/README.md.
(function () {
  "use strict";

  var STORAGE_KEY = "gameLibrary.theme.v1";
  var DEFAULT_THEME = "christmas";

  function icon(inner) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  }

  // ---- Danh sách theme. id trùng tên thư mục themes/<id>/ ----
  var THEMES = [
    {
      id: "christmas", label: "Giáng Sinh", fx: "christmas/effects.js",
      themeColor: { dark: "#08110e", light: "#f3f7f4" },
      icon: icon('<path d="M12 3.5l3.5 4.5h-1.8l3.8 4.7h-2.2l4 5H4.7l4-5H6.5l3.8-4.7H8.5z"/><path d="M12 17.7V21"/>')
    },
    {
      id: "tet", label: "Tết", fx: "tet/effects.js",
      themeColor: { dark: "#150807", light: "#fff5e6" },
      icon: icon('<circle cx="12" cy="6.8" r="2.7"/><circle cx="16.95" cy="10.4" r="2.7"/><circle cx="15.06" cy="16.2" r="2.7"/>' +
        '<circle cx="8.94" cy="16.2" r="2.7"/><circle cx="7.05" cy="10.4" r="2.7"/><circle cx="12" cy="12" r="1" fill="currentColor"/>')
    },
    {
      id: "default", label: "Mặc định", fx: null,
      themeColor: { dark: "#0b0a09", light: "#f6f1e7" },
      icon: icon('<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 010 16z" fill="currentColor"/>')
    }
  ];

  var script = document.currentScript;
  var BASE = script && script.src ? script.src.replace(/themes\.js(?:[?#].*)?$/, "") : "themes/";
  var root = document.documentElement;
  var current = null;
  var effectFactories = {};   // id -> factory (do effects.js đăng ký)
  var effectInstances = {};   // id -> {start, stop}
  var loadedScripts = {};
  var switcherEl = null;

  function find(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return null;
  }

  function stored() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function initialTheme() {
    var m = /[?&]theme=([\w-]+)/.exec(location.search); // ?theme=tet — xem thử, không lưu
    if (m && find(m[1])) return m[1];
    var s = stored();
    return find(s) ? s : DEFAULT_THEME;
  }

  function loadScript(path, done) {
    if (loadedScripts[path]) { if (loadedScripts[path] === true) done(); else loadedScripts[path].push(done); return; }
    var waiters = loadedScripts[path] = [done];
    var s = document.createElement("script");
    s.src = BASE + path;
    s.onload = function () { loadedScripts[path] = true; waiters.forEach(function (fn) { fn(); }); };
    s.onerror = function () { delete loadedScripts[path]; }; // hiệu ứng là phụ — lỗi mạng thì bỏ qua
    document.head.appendChild(s);
  }

  function startEffect(theme) {
    if (!theme.fx || !document.body) return;
    loadScript("shared/particles.js", function () {
      loadScript(theme.fx, function () {
        if (current !== theme.id) return; // người dùng đã đổi theme trong lúc chờ tải
        if (!effectInstances[theme.id] && effectFactories[theme.id]) {
          effectInstances[theme.id] = effectFactories[theme.id]({ particles: window.ThemeParticles.create });
        }
        if (effectInstances[theme.id]) effectInstances[theme.id].start();
      });
    });
  }

  function syncUi(theme) {
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      var media = metas[i].getAttribute("media") || "";
      metas[i].setAttribute("content", /light/.test(media) ? theme.themeColor.light : theme.themeColor.dark);
    }
    if (!switcherEl) return;
    var btns = switcherEl.querySelectorAll(".theme-switcher__btn");
    for (var j = 0; j < btns.length; j++) {
      btns[j].setAttribute("aria-pressed", btns[j].getAttribute("data-theme-id") === theme.id ? "true" : "false");
    }
  }

  function apply(id, persist) {
    var theme = find(id) || find(DEFAULT_THEME);
    if (current && current !== theme.id && effectInstances[current]) effectInstances[current].stop();
    current = theme.id;
    root.setAttribute("data-theme", theme.id);
    if (persist) { try { localStorage.setItem(STORAGE_KEY, theme.id); } catch (e) {} }
    syncUi(theme);
    startEffect(theme);
  }

  function buildSwitcher() {
    switcherEl = document.createElement("div");
    switcherEl.className = "theme-switcher";
    switcherEl.setAttribute("role", "group");
    switcherEl.setAttribute("aria-label", "Chọn giao diện");
    switcherEl.innerHTML = THEMES.map(function (t) {
      return '<button type="button" class="theme-switcher__btn" data-theme-id="' + t.id + '" title="Giao diện ' +
        t.label + '" aria-pressed="false">' + t.icon + '<span class="theme-switcher__label">' + t.label + "</span></button>";
    }).join("");
    switcherEl.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".theme-switcher__btn") : null;
      if (btn) apply(btn.getAttribute("data-theme-id"), true);
    });
    document.body.appendChild(switcherEl);
  }

  window.GameThemes = {
    list: function () { return THEMES.slice(); },
    get: function () { return current; },
    set: function (id) { apply(id, true); },
    registerEffect: function (id, factory) { effectFactories[id] = factory; }
  };

  // 1) Đặt theme ngay khi đang parse <head> để lần vẽ đầu tiên đã đúng màu.
  apply(initialTheme(), false);

  // 2) Khi có <body>: dựng switcher và bật hiệu ứng.
  function ready() { buildSwitcher(); apply(current, false); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();

  // 3) Đổi theme ở tab khác → tab này đổi theo.
  window.addEventListener("storage", function (e) {
    if (e.key === STORAGE_KEY && find(e.newValue) && e.newValue !== current) apply(e.newValue, false);
  });
})();
