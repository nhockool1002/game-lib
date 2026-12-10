(function () {
  "use strict";
  var GAME_URL = "https://moto-brawl-hightway-chaos-dist.vercel.app";
  var modal = document.getElementById("motoModal");
  var frameWrap = document.getElementById("motoFrame");
  if (!modal || !frameWrap) return;

  // Mobile (màn hình hẹp hoặc thiết bị cảm ứng): không mở modal, nút trên menu cũng bị ẩn bằng
  // cùng media query này trong style.css — giữ 2 nơi khớp nhau.
  var mobileMq = window.matchMedia("(max-width: 767px), (pointer: coarse)");

  // iframe chỉ được tạo khi mở và gỡ khi đóng, để game (và âm thanh) dừng hẳn lúc đóng modal.
  function open() {
    if (mobileMq.matches) return;
    if (!frameWrap.firstChild) {
      var f = document.createElement("iframe");
      f.src = GAME_URL;
      f.title = "Moto 3D BRAWL";
      f.allow = "fullscreen; autoplay; gamepad";
      f.setAttribute("allowfullscreen", "");
      frameWrap.appendChild(f);
    }
    modal.hidden = false;
    document.body.classList.add("moto-open");
  }
  function close() {
    modal.hidden = true;
    frameWrap.innerHTML = "";
    document.body.classList.remove("moto-open");
  }

  // Nút nằm trong #tabs, vốn bị app.js render lại liên tục — nên bắt sự kiện ở document.
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest(".moto-btn")) open();
    else if (t.closest("#motoModal [data-close]")) close();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) close();
  });

  var onMqChange = function () { if (mobileMq.matches && !modal.hidden) close(); };
  if (mobileMq.addEventListener) mobileMq.addEventListener("change", onMqChange);
  else if (mobileMq.addListener) mobileMq.addListener(onMqChange);

  open();
})();
