// Hiệu ứng theme Giáng Sinh: tuyết rơi.
GameThemes.registerEffect("christmas", function (api) {
  return api.particles({
    shape: "flake",
    size: [1, 4.2], crystalFrom: 3.2,   // hạt > 3.2px vẽ thành bông tuyết 6 cánh
    speed: [22, 78], sway: 24, wind: 6,
    opacity: [0.35, 0.9],
    areaPerItem: 8500, maxCount: 130,   // mật độ theo diện tích màn hình → mobile tự ít hạt hơn
    colors: {
      dark: ["#ffffff", "#e6f1ff", "#d5e6f7"],
      light: ["#8fb0c9", "#a9c3d8", "#7d9fba"]  // nền sáng: tuyết ngả xanh xám để còn nhìn thấy
    }
  });
});
