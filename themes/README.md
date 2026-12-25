# Theme theo mùa

Mỗi trang chỉ nạp 2 file: `themes/themes.css` (trong `<head>`, sau `style.css`) và
`themes/themes.js` (đồng bộ trong `<head>`). Thẻ `<html>` có sẵn `data-theme="christmas"` làm mặc định.

```
themes/
  themes.css          điểm vào CSS — @import base + từng theme
  themes.js           danh sách theme (THEMES), lưu lựa chọn, switcher, nạp hiệu ứng
  shared/
    base.css          class dùng chung: .theme-switcher, .theme-fx, dải trang trí, biểu tượng tiêu đề
    particles.js      bộ máy hạt rơi dùng chung (tuyết, cánh hoa)
  christmas/          theme.css · effects.js (tuyết) · mark.svg
  tet/                theme.css · effects.js (cánh mai/đào) · mark.svg
```

## Cách hoạt động

- Theme = bộ biến màu ghi đè lên `style.css` qua `:root[data-theme="<id>"]`. Bản sáng nằm trong
  `@media (prefers-color-scheme: light)` — theo hệ thống, giống theme gốc.
- Lựa chọn lưu ở `localStorage["gameLibrary.theme.v1"]`; chưa chọn thì dùng `DEFAULT_THEME` trong `themes.js`.
- `?theme=<id>` trên URL để xem thử một theme mà không lưu.
- Hiệu ứng chỉ tải khi theme được bật, tự dừng khi tab ẩn, và tắt hẳn với `prefers-reduced-motion`.

## Thêm theme mới (ví dụ `trungthu`)

1. Tạo `themes/trungthu/theme.css`: copy `tet/theme.css`, đổi `data-theme` và bảng màu (cả tối lẫn sáng).
   Tuỳ chọn: `--theme-strip`, `--theme-glow`, `mark.svg`.
2. Thêm `@import url("trungthu/theme.css");` vào `themes.css`.
3. Thêm một mục vào mảng `THEMES` trong `themes.js` (`id`, `label`, `icon`, `themeColor`, `fx`).
4. Tuỳ chọn hiệu ứng: `themes/trungthu/effects.js` gọi
   `GameThemes.registerEffect("trungthu", api => api.particles({...}))` — xem `christmas/effects.js`.

Không cần sửa HTML hay chạy lại build.
