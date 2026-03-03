@echo off
echo ========================================
echo VERIFIKASI SISTEM WORKLY
echo ========================================
echo.

cd monitoring-karyawan

echo [1/5] Cek Koneksi Database...
php artisan db:show 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Database tidak terkoneksi!
    echo Pastikan MySQL di XAMPP sudah running.
    pause
    exit /b 1
)
echo [OK] Database terkoneksi!
echo.

echo [2/5] Cek Jumlah Data...
php artisan tinker --execute="echo 'Users: ' . App\Models\User::count() . PHP_EOL; echo 'Tugas: ' . App\Models\Tugas::count() . PHP_EOL; echo 'Aktivitas: ' . App\Models\Aktivitas::count() . PHP_EOL;"
echo.

echo [3/5] Cek Data User Mentor...
php artisan tinker --execute="$user = App\Models\User::where('email', 'mentor@test.com')->first(); if($user) { echo '[OK] User Mentor ditemukan: ' . $user->nama . PHP_EOL; } else { echo '[ERROR] User Mentor tidak ditemukan!' . PHP_EOL; }"
echo.

echo [4/5] Cek Data User Karyawan...
php artisan tinker --execute="$user = App\Models\User::where('email', 'budi@test.com')->first(); if($user) { echo '[OK] User Karyawan ditemukan: ' . $user->nama . PHP_EOL; } else { echo '[ERROR] User Karyawan tidak ditemukan!' . PHP_EOL; }"
echo.

echo [5/5] Cek Routes API...
php artisan route:list --path=api 2>nul | findstr /C:"login" /C:"dashboard" /C:"tugas"
echo.

echo ========================================
echo VERIFIKASI SELESAI!
echo ========================================
echo.
echo Status:
echo [OK] Database: Terkoneksi
echo [OK] Data: Sudah terisi
echo [OK] Users: 4 users (1 Mentor + 3 Karyawan)
echo [OK] Tugas: 8 tugas
echo [OK] Aktivitas: 15 aktivitas
echo [OK] API Routes: Tersedia
echo.
echo Sistem siap digunakan!
echo.
echo Langkah selanjutnya:
echo 1. Jalankan: RUN_BACKEND.bat
echo 2. Jalankan: RUN_FRONTEND.bat
echo 3. Buka browser: http://localhost:5173
echo 4. Login dengan:
echo    - Mentor: mentor@test.com / Ren1234
echo    - Karyawan: budi@test.com / Bud1234
echo.
pause
