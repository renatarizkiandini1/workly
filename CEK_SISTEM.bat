@echo off
echo ========================================
echo CEK STATUS SISTEM WORKLY
echo ========================================
echo.

echo [1] Cek PHP Version...
php --version
echo.

echo [2] Cek Composer...
composer --version
echo.

echo [3] Cek Node.js...
node --version
echo.

echo [4] Cek NPM...
npm --version
echo.

echo [5] Cek Koneksi Database...
cd monitoring-karyawan
php artisan db:show
echo.

echo ========================================
echo CEK SELESAI!
echo ========================================
echo.
echo Jika semua OK, jalankan:
echo 1. SETUP_DATABASE.bat (untuk setup database)
echo 2. RUN_BACKEND.bat (untuk jalankan backend)
echo 3. RUN_FRONTEND.bat (untuk jalankan frontend)
echo.
pause
