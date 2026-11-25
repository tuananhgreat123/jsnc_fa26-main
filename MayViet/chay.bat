@echo off
chcp 65001 >nul
title May Viet - Dang chay web
cd /d "%~dp0"

rem --- Tim PHP: uu tien PHP cua XAMPP ---
set "PHP=php"
if exist "C:\xampp\php\php.exe" set "PHP=C:\xampp\php\php.exe"

rem --- Bat MySQL cua XAMPP neu chua chay ---
tasklist /FI "IMAGENAME eq mysqld.exe" 2>nul | find /I "mysqld.exe" >nul
if errorlevel 1 (
  if exist "C:\xampp\mysql\bin\mysqld.exe" (
    echo Dang bat MySQL cua XAMPP...
    start "" /min "C:\xampp\mysql\bin\mysqld.exe" --defaults-file="C:\xampp\mysql\bin\my.ini" --standalone
    timeout /t 6 >nul
  ) else (
    echo [!] Chua thay MySQL dang chay. Hay mo XAMPP va bam Start o MySQL.
  )
)

echo.
echo ==============================================
echo   May Viet dang chay tai: http://localhost:8000
echo   (Dong cua so nay de tat web)
echo ==============================================
start "" http://localhost:8000
"%PHP%" -S localhost:8000
pause
