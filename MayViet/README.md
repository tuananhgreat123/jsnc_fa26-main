# 🌤️ Mây Việt – Website đặt tour du lịch

Đồ án môn PHP · mô hình **MVC thuần (OOP)** · PHP + MySQL (PDO) + Bootstrap 5.
Giao diện xanh – trắng, chuyển động mượt, nhiều tính năng giữ chân khách hàng.

## 👥 Thành viên & phân công công việc

| Thành viên | Phần phụ trách | Chức năng chính |
|---|---|---|
| **Lê Văn Tuấn Anh** | Giao diện khách hàng, nội dung & bảng xếp hạng | Giao diện xanh – trắng & chuyển động, trang chủ, tìm kiếm/lọc/chi tiết tour, cẩm nang SEO, bảng xếp hạng |
| **Nguyễn Văn Trường** | Tài khoản, giỏ tour, đặt tour, voucher & mini-game | Đăng ký/đăng nhập, giỏ tour, yêu thích, đặt tour & đơn hàng, mã giảm giá, đánh giá, mini-game nhận quà |
| **Nguyễn Kim Huy** | Quản trị, cơ sở dữ liệu, cây thành tích & hạng thành viên | Thiết kế CSDL & tự cài đặt, khu quản trị (admin), routes/cấu hình, cây thành tích, hạng thành viên |

👉 Chi tiết từng người (chức năng, danh sách file Controller/Model/View phụ trách, khối lượng): **[docs/PHAN_CONG_CONG_VIEC.md](docs/PHAN_CONG_CONG_VIEC.md)**

## 🚀 Chạy web (không cần cấu hình gì)

Web **tự dò đường dẫn** và **tự tạo database + nạp dữ liệu** ở lần chạy đầu tiên.

**Cách 1 – Windows, nhanh nhất:** cài [XAMPP](https://www.apachefriends.org) (PHP 8+, MySQL), rồi bấm đúp **`chay.bat`**.
Trình duyệt tự mở `http://localhost:8000`. (Script tự bật MySQL của XAMPP nếu chưa chạy.)

**Cách 2 – Dùng terminal (Windows/Mac/Linux):** bật MySQL/MariaDB, rồi trong thư mục dự án:
```
php -S localhost:8000
```
(Windows + XAMPP: `C:\xampp\php\php.exe -S localhost:8000`.) Mở `http://localhost:8000`.

**Cách 3 – Dùng Apache của XAMPP:** chép thư mục vào `C:\xampp\htdocs\DuLichViet`, bật **Apache + MySQL**, mở `http://localhost/DuLichViet/`.

Lần mở đầu tiên web tự tạo database `du_lich_viet`, nạp `database/du_lich_viet.sql` và dữ liệu mẫu (vài giây). Không cần phpMyAdmin.

> ⚠️ GitHub chỉ lưu mã nguồn. **GitHub Pages không chạy được PHP**; muốn web online hãy đưa lên hosting PHP + MySQL (ví dụ InfinityFree), hoặc dùng GitHub Codespaces.

## 🔑 Tài khoản demo
| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@gmail.com` | `123456` |
| Khách hàng | `khachhang@gmail.com` | `123456` |

(8 khách mẫu `mau1@gmail.com` … `mau8@gmail.com` cũng dùng mật khẩu `123456`, để bảng xếp hạng có dữ liệu demo.)

## ⚙️ Tuỳ chỉnh khi cần
Mặc định dùng MySQL của XAMPP (user `root`, không mật khẩu). Nếu máy bạn khác:
1. Sao chép `configs/env.local.example.php` thành `configs/env.local.php`.
2. Bỏ dấu `//` ở dòng cần đổi (mật khẩu, tên database, `AUTO_DU_LIEU_MAU`…).

`env.local.php` đã nằm trong `.gitignore` nên mật khẩu không bị đưa lên GitHub.

**Lỗi thường gặp**
| Hiện tượng | Cách xử lý |
|---|---|
| "Chưa kết nối được MySQL" | Bật MySQL (XAMPP → Start) hoặc chạy `chay.bat`; nếu có mật khẩu thì điền trong `env.local.php` |
| "Không tạo được database" (hosting) | Tạo sẵn database rỗng trong bảng điều khiển hosting, điền thông tin vào `env.local.php` |
| "Nạp dữ liệu lỗi" | Xoá database `du_lich_viet` rồi tải lại trang |
| Báo thiếu `mb_…` / `PDO` | Bật `extension=mbstring` và `extension=pdo_mysql` trong `php.ini` |

## ✨ Tính năng
**Khách hàng**
- Xem/tìm/lọc tour, chi tiết, đánh giá, yêu thích, giỏ tour, đặt tour, theo dõi & huỷ đơn, mã giảm giá
- **Ưu đãi cá nhân hoá** theo điểm đến đang xem
- **Mini-game lật thẻ** (chơi thử & chơi nhận quà): 3 cấp độ, 2 lượt/đơn, vòng quay quà ở cấp Khó
- **Cây thành tích**: đặt tour càng nhiều cây càng lớn, mỗi cấp mở một quà
- **Bảng xếp hạng**: đặt tour nhiều nhất & điểm mini-game cao nhất (tuần/tháng/mọi lúc)
- **Hạng thành viên** Explorer / Traveler / Globetrotter
- Cẩm nang du lịch chuẩn SEO (meta, Open Graph, JSON-LD, sitemap), nút hỗ trợ 24/7

**Quản trị:** tour, danh mục, đơn hàng, voucher, người dùng, đánh giá, thống kê.

## 📁 Cấu trúc
```
index.php         điểm vào
chay.bat/.sh      chạy nhanh
routes/           điều hướng ?action=...
controllers/      xử lý nghiệp vụ
models/           truy vấn database (PDO)
views/            giao diện (client, admin, auth)
configs/          env.php (tự dò), cai_dat_tu_dong.php, helper.php, cam_nang.php
assets/           css, js, img, uploads
database/         file .sql
docs/             tài liệu chi tiết
```

## 🖼️ Ảnh
Ảnh tour ưu tiên file trong `assets/img/` (vd `tour-ha-long.jpg`); nếu không có sẽ dùng ảnh trên mạng và tự chuyển ảnh dự phòng khi lỗi. Chi tiết: `docs/HUONG_DAN_SUA_ANH_BI_TRONG.txt`.

## 📝 Ghi chú
Dự án phục vụ học tập. Ảnh minh hoạ thuộc về chủ sở hữu tương ứng.
