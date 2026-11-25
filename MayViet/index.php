<?php

// Khởi động session
session_start();

// Tự động load class Model và Controller
spl_autoload_register(function ($ten_class) {
    $ten_file = "$ten_class.php";

    $duong_dan_model      = PATH_MODEL . $ten_file;
    $duong_dan_controller = PATH_CONTROLLER . $ten_file;

    if (is_readable($duong_dan_model)) {
        require_once $duong_dan_model;
    } elseif (is_readable($duong_dan_controller)) {
        require_once $duong_dan_controller;
    }
});

// Load cấu hình (tự dò BASE_URL, kết nối MySQL mặc định của XAMPP)
require_once './configs/env.php';
require_once './configs/helper.php';

// Lần chạy đầu: tự tạo database + nạp dữ liệu nếu chưa có
require_once './configs/cai_dat_tu_dong.php';
mv_tu_dong_cai_dat_database();

// Điều hướng URL
require_once './routes/index.php';
