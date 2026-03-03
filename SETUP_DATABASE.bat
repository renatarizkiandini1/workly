@echo off
echo ========================================
echo SETUP DATABASE WORKLY
echo ========================================
echo.

cd monitoring-karyawan

echo [1/4] Membersihkan cache Laravel...
php artisan config:clear
php artisan cache:clear
echo.

echo [2/4] Menjalankan migrasi database...
php artisan migrate:fresh
echo.

echo [3/4] Mengisi database dengan data dummy...
php artisan db:seed
echo.

echo [4/4] Setup selesai!
echo.
echo ========================================
echo DATABASE WORKLY BERHASIL DI-SETUP!
echo ========================================
echo.
echo Data Login:
echo - Mentor: mentor@test.com / Ren1234
echo - Karyawan 1: budi@test.com / Bud1234
echo - Karyawan 2: siti@test.com / password
echo - Karyawan 3: agus@test.com / password
echo.
echo Untuk menjalankan backend:
echo   cd monitoring-karyawan
echo   php artisan serve
echo.
echo Untuk menjalankan frontend:
echo   cd frontend
echo   npm install
echo   npm run dev
echo.
pause
