#!/bin/sh
# Chạy web bằng PHP có sẵn: ./chay.sh  (cần PHP 8+ và MySQL/MariaDB đang chạy)
cd "$(dirname "$0")"
echo "Mây Việt chạy tại: http://localhost:8000  (Ctrl+C để tắt)"
php -S localhost:8000
