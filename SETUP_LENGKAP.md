# 🚀 PANDUAN SETUP WORKLY - LANGKAH DEMI LANGKAH

## ⚠️ PENTING! Baca Ini Dulu

Sebelum menjalankan aplikasi, pastikan:
1. ✅ XAMPP sudah terinstall
2. ✅ MySQL di XAMPP sudah RUNNING (lampu hijau)
3. ✅ Apache di XAMPP sudah RUNNING (lampu hijau)

---

## 📝 LANGKAH 1: Start XAMPP

1. Buka **XAMPP Control Panel**
2. Klik tombol **Start** pada **Apache**
3. Klik tombol **Start** pada **MySQL**
4. Tunggu sampai kedua lampu menjadi **HIJAU**

---

## 📝 LANGKAH 2: Buat Database

### Cara 1: Menggunakan phpMyAdmin (Mudah)
1. Buka browser, ketik: `http://localhost/phpmyadmin`
2. Klik tab **SQL** di bagian atas
3. Copy-paste script ini:

```sql
CREATE DATABASE IF NOT EXISTS workly CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

4. Klik tombol **Go** atau **Kirim**
5. Database `workly` berhasil dibuat! ✅

### Cara 2: Import File SQL
1. Buka browser, ketik: `http://localhost/phpmyadmin`
2. Klik database **workly** (jika belum ada, buat dulu dengan Cara 1)
3. Klik tab **Import**
4. Klik **Choose File** dan pilih file: `monitoring-karyawan/database/workly_setup.sql`
5. Klik **Go**

---

## 📝 LANGKAH 3: Setup Database dengan Data Dummy

Buka **Command Prompt** atau **Terminal**, lalu jalankan:

```bash
cd c:\xampp\htdocs\workly\monitoring-karyawan
php artisan migrate:fresh --seed
```

**Atau double-click file:** `SETUP_DATABASE.bat`

Tunggu sampai muncul pesan: **"Database seeding completed successfully"** ✅

---

## 📝 LANGKAH 4: Install Dependencies

### Backend (Laravel):
```bash
cd c:\xampp\htdocs\workly\monitoring-karyawan
composer install
```

### Frontend (React):
```bash
cd c:\xampp\htdocs\workly\frontend
npm install
```

---

## 📝 LANGKAH 5: Jalankan Aplikasi

### Jalankan Backend (Terminal 1):
```bash
cd c:\xampp\htdocs\workly\monitoring-karyawan
php artisan serve
```

**Atau double-click:** `RUN_BACKEND.bat`

✅ Backend berjalan di: **http://localhost:8000**

### Jalankan Frontend (Terminal 2):
```bash
cd c:\xampp\htdocs\workly\frontend
npm run dev
```

**Atau double-click:** `RUN_FRONTEND.bat`

✅ Frontend berjalan di: **http://localhost:5173**

---

## 🔐 LOGIN KE APLIKASI

Buka browser dan ketik: **http://localhost:5173**

### Login sebagai MENTOR:
- **Email:** mentor@test.com
- **Password:** Ren1234

### Login sebagai KARYAWAN:
- **Email:** budi@test.com
- **Password:** Bud1234

---

## ✅ CHECKLIST SETUP

- [ ] XAMPP MySQL sudah running (lampu hijau)
- [ ] XAMPP Apache sudah running (lampu hijau)
- [ ] Database `workly` sudah dibuat
- [ ] Migrasi dan seeder sudah dijalankan
- [ ] Composer install sudah selesai
- [ ] NPM install sudah selesai
- [ ] Backend running di port 8000
- [ ] Frontend running di port 5173
- [ ] Bisa login dengan akun mentor atau karyawan

---

## 🆘 TROUBLESHOOTING

### ❌ Error: "No connection could be made"
**Penyebab:** MySQL belum running
**Solusi:** 
1. Buka XAMPP Control Panel
2. Start MySQL
3. Tunggu sampai lampu hijau
4. Jalankan ulang perintah setup

### ❌ Error: "Database 'workly' doesn't exist"
**Solusi:**
1. Buka phpMyAdmin: http://localhost/phpmyadmin
2. Buat database baru dengan nama `workly`
3. Jalankan ulang perintah setup

### ❌ Error: "Port 8000 already in use"
**Solusi:**
```bash
php artisan serve --port=8001
```
Lalu update URL di frontend: `frontend/src/api/axios.js` → ganti `8000` jadi `8001`

### ❌ Error: "Port 5173 already in use"
**Solusi:**
1. Tutup aplikasi yang menggunakan port 5173
2. Atau edit `frontend/vite.config.js` untuk ganti port

### ❌ Frontend tidak bisa connect ke Backend
**Solusi:**
1. Pastikan backend running di http://localhost:8000
2. Cek file `frontend/src/api/axios.js`
3. Pastikan `baseURL` adalah `http://localhost:8000/api`
4. Clear cache browser (Ctrl+Shift+Delete)

### ❌ Login gagal terus
**Solusi:**
1. Pastikan database sudah di-seed dengan benar
2. Cek di phpMyAdmin, tabel `users` harus ada data
3. Gunakan email dan password yang benar (lihat bagian LOGIN)
4. Clear cache Laravel:
```bash
cd monitoring-karyawan
php artisan config:clear
php artisan cache:clear
```

---

## 📞 BUTUH BANTUAN?

Jika masih ada masalah:
1. Cek file `monitoring-karyawan/storage/logs/laravel.log` untuk error backend
2. Buka Developer Console di browser (F12) untuk error frontend
3. Screenshot error dan tanyakan ke developer

---

**Selamat! Aplikasi Workly siap digunakan! 🎉**
