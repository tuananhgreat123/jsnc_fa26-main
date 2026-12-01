# 👥 Phân công công việc nhóm – Website Mây Việt

> Đồ án môn PHP · mô hình MVC thuần (OOP) · nhóm 3 thành viên. Mỗi thành viên phụ trách một phần riêng, gồm cả Controller, Model và View tương ứng.

## 1. Danh sách thành viên

| STT | Họ và tên | MSSV | Phần phụ trách chính | Khối lượng (ước tính) |
|:--:|---|---|---|:--:|
| 1 | **Lê Văn Tuấn Anh** | …… | Giao diện khách hàng, nội dung SEO & bảng xếp hạng | ~2.731 dòng (33%) |
| 2 | **Nguyễn Văn Trường** | …… | Tài khoản, giỏ tour, đặt tour, voucher & mini-game | ~2.517 dòng (30%) |
| 3 | **Nguyễn Kim Huy** | …… | Quản trị, cơ sở dữ liệu, cây thành tích & hạng thành viên | ~3.120 dòng (37%) |

*(Số dòng tính trên các file mã nguồn do từng người phụ trách, không gồm tài liệu và ảnh.)*

## 2. Chi tiết công việc từng thành viên

### 1. Lê Văn Tuấn Anh — Giao diện khách hàng, nội dung SEO & bảng xếp hạng

**Chức năng đã thực hiện**
- Thiết kế giao diện xanh – trắng, chuyển động (header, footer, hero, thẻ tour, hiệu ứng cuộn) và logo mâyviệt
- Trang chủ: tìm kiếm nổi, điểm đến, danh sách tour có lọc & “xem thêm”, banner ưu đãi, gallery, FAQ
- Danh sách tour: tìm kiếm, lọc theo điểm đến/giá, sắp xếp, phân trang; trang chi tiết tour & lịch khởi hành
- Cẩm nang du lịch chuẩn SEO (meta, Open Graph, JSON-LD, sitemap); xử lý ảnh dự phòng khi ảnh lỗi
- Bảng xếp hạng: người đặt tour nhiều nhất & điểm mini-game cao nhất (lọc tuần/tháng/mọi lúc)

**File phụ trách**

- *Controllers:* `controllers/TrangChuController.php`, `controllers/SanPhamController.php`, `controllers/CamNangController.php`, `controllers/SeoController.php`, `controllers/XepHangController.php`
- *Models:* `models/SanPhamModel.php`, `models/DanhMucModel.php`, `models/XepHangModel.php`
- *Views:* `views/layout_client.php`, `views/client/trang_chu.php`, `views/client/_the_san_pham.php`, `views/client/san_pham_danh_sach.php`, `views/client/san_pham_chi_tiet.php`, `views/client/cam_nang_danh_sach.php`, `views/client/cam_nang_chi_tiet.php`, `views/client/bang_xep_hang.php`
- *CSS / JS / khác:* `assets/css/mayviet.css`, `assets/js/mayviet.js`, `configs/helper.php`, `configs/cam_nang.php`

### 2. Nguyễn Văn Trường — Tài khoản, giỏ tour, đặt tour, voucher & mini-game

**Chức năng đã thực hiện**
- Đăng ký, đăng nhập, đăng xuất, phân quyền admin/khách hàng
- Giỏ tour (thêm, sửa số khách, xoá), danh sách tour yêu thích
- Đặt tour: nhập thông tin, kiểm tra tồn chỗ, tính tiền; theo dõi “Tour của tôi”, huỷ đơn khi còn chờ xác nhận
- Mã giảm giá (voucher) & ưu đãi cá nhân hoá theo điểm đến; đánh giá tour sau khi hoàn thành
- Mini-game lật thẻ: chơi thử & chơi nhận quà (2 lượt/đơn, 3 cấp độ, vòng quay quà ở cấp Khó, tạo voucher cá nhân)

**File phụ trách**

- *Controllers:* `controllers/DangKyController.php`, `controllers/DangNhapController.php`, `controllers/GioHangController.php`, `controllers/DonHangController.php`, `controllers/YeuThichController.php`, `controllers/DanhGiaController.php`, `controllers/TroChoiController.php`
- *Models:* `models/NguoiDungModel.php`, `models/GioHangModel.php`, `models/DonHangModel.php`, `models/YeuThichModel.php`, `models/DanhGiaModel.php`, `models/VoucherModel.php`, `models/GameModel.php`
- *Views:* `views/auth/_dau_trang.php`, `views/auth/dang_ky.php`, `views/auth/dang_nhap.php`, `views/client/gio_hang.php`, `views/client/dat_hang.php`, `views/client/don_hang_chi_tiet.php`, `views/client/don_hang_cua_toi.php`, `views/client/don_hang_thanh_cong.php`, `views/client/yeu_thich.php`, `views/client/tro_choi.php`

### 3. Nguyễn Kim Huy — Quản trị, cơ sở dữ liệu, cây thành tích & hạng thành viên

**Chức năng đã thực hiện**
- Thiết kế & tạo cơ sở dữ liệu (các bảng, quan hệ, dữ liệu mẫu), kết nối PDO, tự động cài đặt database lần chạy đầu
- Khu quản trị: thống kê tổng quan; quản lý tour, danh mục, đơn hàng, voucher, người dùng, đánh giá, yêu thích
- Điều hướng (routes) và cấu hình hệ thống (env, tự dò đường dẫn)
- Cây thành tích: cây lớn theo số tour đã đặt, mỗi cấp mở một quà (voucher cá nhân), hình cây SVG chuyển động
- Hạng thành viên Explorer / Traveler / Globetrotter: điều kiện lên hạng, hệ số điểm thưởng, tiến độ

**File phụ trách**

- *Controllers:* `controllers/AdminDanhGiaController.php`, `controllers/AdminDanhMucController.php`, `controllers/AdminDonHangController.php`, `controllers/AdminNguoiDungController.php`, `controllers/AdminSanPhamController.php`, `controllers/AdminTrangChuController.php`, `controllers/AdminVoucherController.php`, `controllers/AdminYeuThichController.php`, `controllers/CayThanhTichController.php`, `controllers/ThanhVienController.php`
- *Models:* `models/BaseModel.php`, `models/CayThanhTichModel.php`, `models/ThanhVienModel.php`
- *Views:* `views/layout_admin.php`, `views/admin/trang_chu.php`, `views/admin/danh_gia/danh_sach.php`, `views/admin/danh_muc/danh_sach.php`, `views/admin/danh_muc/them_sua.php`, `views/admin/don_hang/chi_tiet.php`, `views/admin/don_hang/danh_sach.php`, `views/admin/nguoi_dung/danh_sach.php`, `views/admin/nguoi_dung/them_sua.php`, `views/admin/san_pham/danh_sach.php`, `views/admin/san_pham/them_sua.php`, `views/admin/voucher/danh_sach.php`, `views/admin/voucher/them_sua.php`, `views/admin/yeu_thich/danh_sach.php`, `views/client/cay_thanh_tich.php`, `views/client/_cay_svg.php`, `views/client/hang_thanh_vien.php`
- *Cơ sở dữ liệu / cấu hình:* `database/du_lich_viet.sql`, `database/du_lieu_mau_xep_hang.sql`, `configs/cai_dat_tu_dong.php`, `configs/env.php`, `configs/env.local.example.php`, `routes/index.php`, `index.php`

## 3. Công việc chung của cả nhóm

- Lên ý tưởng và thống nhất tính năng (mini-game nhận quà, cây thành tích, hạng thành viên, ưu đãi cá nhân hoá, chăm sóc khách hàng 24/7)
- Thống nhất cấu trúc MVC, quy ước đặt tên file/biến (tiếng Việt không dấu)
- Kiểm thử chéo: mỗi người chạy thử phần của người khác và báo lỗi
- Triển khai website lên hosting và đăng mã nguồn lên GitHub, viết README

## 4. Bảng đối chiếu chức năng – người phụ trách

| Chức năng | Người phụ trách | Controller chính |
|---|---|---|
| Trang chủ, tìm kiếm, lọc, chi tiết tour | Lê Văn Tuấn Anh | `TrangChuController`, `SanPhamController` |
| Cẩm nang SEO, sitemap | Lê Văn Tuấn Anh | `CamNangController`, `SeoController` |
| Bảng xếp hạng | Lê Văn Tuấn Anh | `XepHangController` |
| Đăng ký / đăng nhập | Nguyễn Văn Trường | `DangKyController`, `DangNhapController` |
| Giỏ tour, yêu thích | Nguyễn Văn Trường | `GioHangController`, `YeuThichController` |
| Đặt tour, đơn hàng, voucher | Nguyễn Văn Trường | `DonHangController` |
| Đánh giá tour | Nguyễn Văn Trường | `DanhGiaController` |
| Mini-game nhận quà | Nguyễn Văn Trường | `TroChoiController` |
| Khu quản trị (admin) | Nguyễn Kim Huy | `Admin*Controller` |
| Cơ sở dữ liệu, cài đặt tự động | Nguyễn Kim Huy | `BaseModel`, `configs/cai_dat_tu_dong.php` |
| Cây thành tích | Nguyễn Kim Huy | `CayThanhTichController` |
| Hạng thành viên | Nguyễn Kim Huy | `ThanhVienController` |

## 5. Minh chứng trên GitHub

- Mỗi thành viên commit phần việc của mình bằng **tài khoản GitHub riêng** để lịch sử ghi đúng tên (xem tại *Insights → Contributors* hoặc `git log --author="Tên"`).
- Mỗi tính năng nên có commit riêng với lời nhắn rõ ràng, ví dụ: `Truong: them chuc nang gio hang`.
