@echo off
echo ========================================
echo MENJALANKAN BACKEND LARAVEL
echo ========================================
echo.
echo Backend akan berjalan di: http://localhost:8000
echo Tekan Ctrl+C untuk menghentikan server
echo.

cd monitoring-karyawan
php artisan serve
