<?php

// ==========================================
// CẤU HÌNH – TỰ ĐỘNG DÒ, KHÔNG CẦN SỬA GÌ
// Muốn đổi mật khẩu MySQL / tên database: tạo file configs/env.local.php
// (xem env.local.example.php). File env.local.php không được đưa lên GitHub.
// ==========================================
if (file_exists(__DIR__ . '/env.local.php')) {
    require __DIR__ . '/env.local.php';
}

// Đường dẫn web: tự dò theo địa chỉ đang truy cập (XAMPP, php -S, hosting đều chạy được)
if (!defined('BASE_URL')) {
    $_https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    $_host  = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $_thu_muc = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
    define('BASE_URL', ($_https ? 'https' : 'http') . '://' . $_host . $_thu_muc . '/');
}

// Đường dẫn thư mục gốc
define('PATH_ROOT',             __DIR__ . '/../');

// Đường dẫn thư mục views
define('PATH_VIEW',             PATH_ROOT . 'views/');

// Đường dẫn file layout admin & layout client
define('PATH_VIEW_ADMIN',       PATH_ROOT . 'views/layout_admin.php');
define('PATH_VIEW_CLIENT',      PATH_ROOT . 'views/layout_client.php');

// Đường dẫn web tới thư mục ảnh upload
define('BASE_ASSETS_UPLOADS',   BASE_URL . 'assets/uploads/');

// Đường dẫn server tới thư mục ảnh upload
define('PATH_ASSETS_UPLOADS',   PATH_ROOT . 'assets/uploads/');

// Đường dẫn controllers
define('PATH_CONTROLLER',       PATH_ROOT . 'controllers/');

// Đường dẫn models
define('PATH_MODEL',            PATH_ROOT . 'models/');

// ==========================================
// THÔNG TIN KẾT NỐI DATABASE (mặc định của XAMPP; có thể ghi đè bằng env.local.php hoặc biến môi trường)
// ==========================================
$_env = fn($ten, $mac_dinh) => getenv($ten) !== false ? getenv($ten) : $mac_dinh;
if (!defined('DB_HOST'))     define('DB_HOST',     $_env('DB_HOST', 'localhost'));
if (!defined('DB_PORT'))     define('DB_PORT',     $_env('DB_PORT', '3306'));
if (!defined('DB_USERNAME')) define('DB_USERNAME', $_env('DB_USERNAME', 'root'));
if (!defined('DB_PASSWORD')) define('DB_PASSWORD', $_env('DB_PASSWORD', ''));
if (!defined('DB_NAME'))     define('DB_NAME',     $_env('DB_NAME', 'du_lich_viet'));
// Lần chạy đầu: tự nạp thêm dữ liệu mẫu cho bảng xếp hạng (đặt false nếu không muốn)
if (!defined('AUTO_DU_LIEU_MAU')) define('AUTO_DU_LIEU_MAU', true);
define('DB_OPTIONS', [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);
