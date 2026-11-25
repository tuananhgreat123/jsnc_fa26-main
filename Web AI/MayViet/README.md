# 🌤️ Mây Việt – Website đặt tour (HTML + JavaScript + axios + json-server)

Bản **thuần HTML/CSS/JS** của đồ án Mây Việt, chạy theo kiểu bài lab: `index.html` + file `.js` + `db.json`.
Không cần PHP, không cần XAMPP.

## 🚀 Cách chạy

**Cách 1 – Chạy ngay bằng `index.html` (dễ nhất)**
1. Mở thư mục bằng VS Code, cài extension **Live Server**.
2. Chuột phải `index.html` → **Open with Live Server**. Xong!

Ở cách này dữ liệu lưu trong trình duyệt (localStorage), nạp sẵn từ `js/data.js`. Muốn xoá làm lại: đăng nhập admin → **Đặt lại dữ liệu mẫu**.
(Bấm đúp mở file trực tiếp cũng chạy được; Live Server cho trải nghiệm tốt hơn.)

**Cách 2 – Có json-server (dữ liệu ghi vào `db.json`, giống bài lab)**
```
npm install
npm start
```
json-server chạy ở `http://localhost:3000`. Sau đó mở `index.html` bằng Live Server như cách 1.
Web **tự nhận ra** json-server: chân trang hiện *"Dữ liệu: json-server (db.json)"*. Tắt json-server thì web tự quay về localStorage.

> Dùng **json-server 0.17.x** (đã ghi sẵn trong `package.json`). Đổi cổng thì sửa `js/config.js`.

**Cách 3 – Đưa lên GitHub Pages** (Settings → Pages → chọn nhánh `main`, thư mục `/ (root)`): web chạy online ở chế độ localStorage.

## 🔑 Tài khoản demo
| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@gmail.com` | `123456` |
| Khách hàng | `khachhang@gmail.com` | `123456` |

8 khách mẫu `mau1@gmail.com` … `mau8@gmail.com` (mật khẩu `123456`) có sẵn đơn và điểm game để bảng xếp hạng có dữ liệu.
> Mật khẩu lưu dạng thường trong `db.json` – chỉ phù hợp bài tập/demo.

## ✨ Tính năng
- Xem/tìm/lọc/sắp xếp tour, chi tiết tour, đánh giá, yêu thích, giỏ tour, đặt tour, theo dõi & huỷ đơn, mã giảm giá
- **Ưu đãi cá nhân hoá** theo điểm đến đang xem (vd `MAYHALONG8`)
- **Mini-game lật thẻ**: chơi thử miễn phí & chơi nhận quà (2 lượt/đơn, 3 cấp độ, vòng quay ở cấp Khó)
- **Cây thành tích**: đặt tour càng nhiều cây càng lớn, mỗi cấp mở một quà
- **Bảng xếp hạng**: đặt tour nhiều nhất & điểm mini-game cao nhất (tuần / tháng / mọi lúc)
- **Hạng thành viên** Explorer / Traveler / Globetrotter, cẩm nang du lịch, nút hỗ trợ 24/7
- **Quản trị** (`admin.html`): tổng quan, **thêm/sửa/xoá tour** (`add.html`, `edit.html`), đổi trạng thái đơn, người dùng, voucher

## 📁 Cấu trúc
```
index.html  tours.html  tour.html  cart.html  checkout.html  success.html
orders.html  favorites.html  login.html  register.html
game.html  tree.html  ranking.html  member.html  guides.html
admin.html  add.html  edit.html
db.json            dữ liệu (json-server)
package.json       chạy json-server
css/               mayviet.css, admin.css
js/config.js       địa chỉ json-server
js/data.js         dữ liệu mẫu dự phòng (bản sao db.json)
js/db.js           lớp dữ liệu: axios ↔ json-server hoặc localStorage
js/logic.js        đăng nhập, giỏ, voucher, cây, hạng, xếp hạng, game
js/layout.js       header / footer / thẻ tour dùng chung
js/<trang>.js      mã riêng từng trang
assets/img/        logo, ảnh minh hoạ (SVG)
```

## 🖼️ Ảnh
Ảnh tour lấy từ web ngoài, tự chuyển ảnh dự phòng khi lỗi. Muốn ổn định tuyệt đối: chép ảnh vào `assets/img/` rồi sửa đường dẫn `image` trong `db.json` và `js/data.js` (hoặc nhập link ảnh khi sửa tour trong trang admin).

## 📝 Ghi chú
Đồ án học tập. Ảnh minh hoạ thuộc về chủ sở hữu tương ứng.
