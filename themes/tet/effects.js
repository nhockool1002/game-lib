// Hiệu ứng theme Tết: cánh mai vàng / đào hồng bay.
GameThemes.registerEffect("tet", function (api) {
  return api.particles({
    shape: "petal",
    size: [4, 8],
    speed: [26, 62], sway: 38, wind: 10,
    opacity: [0.55, 0.92],
    areaPerItem: 30000, maxCount: 42,
    colors: {
      dark: ["#f6c644", "#ffd96b", "#ff9fb0", "#f6c644"],
      light: ["#e2a611", "#efb92a", "#f07f96", "#e2a611"]
    }
  });
});
