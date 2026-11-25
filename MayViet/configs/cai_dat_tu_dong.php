<?php

// ==========================================
// TỰ ĐỘNG TẠO DATABASE LẦN CHẠY ĐẦU
// Mở index.php → nếu chưa có database/bảng thì web tự tạo và nạp database/du_lich_viet.sql
// ==========================================

function mv_trang_loi_database($tieu_de, $chi_tiet)
{
    http_response_code(500);
    echo '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Mây Việt – Cài đặt</title><style>body{font-family:system-ui,Segoe UI,sans-serif;background:#f6f8fc;color:#16233b;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0}
    .b{background:#fff;border:1px solid #e3e8f1;border-radius:18px;padding:34px 38px;max-width:640px;box-shadow:0 20px 50px rgba(15,43,82,.1)}
    h2{margin:0 0 10px;color:#1a66e6}code{background:#eef3fc;padding:2px 7px;border-radius:6px}li{margin:6px 0}small{color:#66748a;word-break:break-word}</style></head><body><div class="b">
    <h2>' . htmlspecialchars($tieu_de) . '</h2>' . $chi_tiet . '</div></body></html>';
    exit;
}

function mv_tu_dong_cai_dat_database()
{
    if (!empty($_SESSION['mv_db_san_sang'])) return;

    $goc = sprintf('mysql:host=%s;port=%s;charset=utf8mb4', DB_HOST, DB_PORT);
    $moi_nhap = false;

    try {
        $pdo = new PDO($goc . ';dbname=' . DB_NAME, DB_USERNAME, DB_PASSWORD, DB_OPTIONS);
    } catch (PDOException $e) {
        // Chưa có database → thử tự tạo
        if ((int)$e->getCode() === 1049 || stripos($e->getMessage(), 'Unknown database') !== false) {
            try {
                $root = new PDO($goc, DB_USERNAME, DB_PASSWORD, DB_OPTIONS);
                $root->exec('CREATE DATABASE IF NOT EXISTS `' . str_replace('`', '', DB_NAME) . '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
                $pdo = new PDO($goc . ';dbname=' . DB_NAME, DB_USERNAME, DB_PASSWORD, DB_OPTIONS);
            } catch (PDOException $e2) {
                mv_trang_loi_database('Không tạo được database',
                    '<p>Tài khoản MySQL không có quyền tạo database <code>' . htmlspecialchars(DB_NAME) . '</code>.</p><ul>
                    <li>Hãy tạo database rỗng tên đó trong phpMyAdmin / bảng điều khiển hosting, rồi tải lại trang.</li>
                    <li>Hoặc đổi tên/mật khẩu trong <code>configs/env.local.php</code>.</li></ul><small>' . htmlspecialchars($e2->getMessage()) . '</small>');
            }
        } else {
            mv_trang_loi_database('Chưa kết nối được MySQL',
                '<ul><li>Mở <b>XAMPP</b> và bấm <b>Start</b> ở <b>MySQL</b> (hoặc chạy file <code>chay.bat</code>).</li>
                <li>Nếu MySQL có mật khẩu: sao chép <code>configs/env.local.example.php</code> thành <code>env.local.php</code> rồi điền <code>DB_PASSWORD</code>.</li></ul>
                <small>' . htmlspecialchars($e->getMessage()) . '</small>');
        }
    }

    // Có database nhưng chưa có bảng → nạp file SQL
    $co_bang = $pdo->query("SHOW TABLES LIKE 'nguoi_dung'")->fetch();
    if (!$co_bang) {
        $moi_nhap = true;
        $file = PATH_ROOT . 'database/du_lich_viet.sql';
        if (!is_readable($file)) {
            mv_trang_loi_database('Thiếu file database', '<p>Không tìm thấy <code>database/du_lich_viet.sql</code>.</p>');
        }
        $sql = file_get_contents($file);
        // Bỏ lệnh tạo/chọn database trong file (đã dùng đúng DB_NAME ở trên)
        $sql = preg_replace('/CREATE\s+DATABASE[^;]*;/i', '', $sql);
        $sql = preg_replace('/^\s*USE\s+[^;]*;/mi', '', $sql);
        try {
            $pdo->exec($sql);
            if (AUTO_DU_LIEU_MAU && is_readable(PATH_ROOT . 'database/du_lieu_mau_xep_hang.sql')) {
                $pdo->exec(file_get_contents(PATH_ROOT . 'database/du_lieu_mau_xep_hang.sql'));
            }
        } catch (PDOException $e3) {
            mv_trang_loi_database('Nạp dữ liệu lỗi', '<p>Có lỗi khi nạp <code>du_lich_viet.sql</code>. Hãy xoá database <code>' . htmlspecialchars(DB_NAME) . '</code> rồi tải lại trang.</p><small>' . htmlspecialchars($e3->getMessage()) . '</small>');
        }
        if (!$pdo->query("SHOW TABLES LIKE 'san_pham'")->fetch()) {
            mv_trang_loi_database('Nạp dữ liệu chưa đủ', '<p>Hãy xoá database <code>' . htmlspecialchars(DB_NAME) . '</code> rồi tải lại trang.</p>');
        }
    }
    $_SESSION['mv_db_san_sang'] = true;
}
