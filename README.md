# WORKLY - Sistem Monitoring dan Visualisasi Aktivitas Tugas Karyawan

Sistem berbasis web untuk monitoring dan visualisasi aktivitas tugas karyawan menggunakan React.js (Frontend) dan Laravel (Backend).

## 🚀 Fitur Utama

### Untuk Mentor:
- Dashboard dengan visualisasi performa karyawan
- Manajemen tugas (create, update, delete)
- Review dan penilaian tugas karyawan
- Manajemen data karyawan
- Monitoring progres tugas real-time

### Untuk Karyawan:
- Dashboard personal dengan statistik tugas
- Melihat daftar tugas yang ditugaskan
- Update progres tugas
- Riwayat tugas yang telah dikerjakan
- Manajemen profil

## 📋 Persyaratan Sistem

- PHP >= 8.1
- Composer
- Node.js >= 16.x
- MySQL/MariaDB
- XAMPP (recommended)

## 🛠️ Instalasi

### 1. Setup Database

**Cara Otomatis (Recommended):**
```bash
# Double click file SETUP_DATABASE.bat
# atau jalankan di terminal:
SETUP_DATABASE.bat
```

**Cara Manual:**
```bash
cd monitoring-karyawan
php artisan migrate:fresh --seed
```

### 2. Install Dependencies

**Backend (Laravel):**
```bash
cd monitoring-karyawan
composer install
```

**Frontend (React):**
```bash
cd frontend
npm install
```

### 3. Konfigurasi Environment

Pastikan file `.env` di folder `monitoring-karyawan` sudah benar:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=workly
DB_USERNAME=root
DB_PASSWORD=
```

## 🎯 Menjalankan Aplikasi

### Cara Otomatis:

1. **Jalankan Backend:**
   - Double click `RUN_BACKEND.bat`
   - Backend akan berjalan di: http://localhost:8000

2. **Jalankan Frontend:**
   - Double click `RUN_FRONTEND.bat`
   - Frontend akan berjalan di: http://localhost:5173

### Cara Manual:

**Backend:**
```bash
cd monitoring-karyawan
php artisan serve
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## 🔐 Data Login Default

### Mentor
- **Email:** mentor@test.com
- **Password:** Ren1234
- **Akses:** Dashboard Mentor, Manajemen Tugas, Manajemen Karyawan

### Karyawan 1 (Budi - Analis Data)
- **Email:** budi@test.com
- **Password:** Bud1234
- **Departemen:** IT

### Karyawan 2 (Siti - Akuntan)
- **Email:** siti@test.com
- **Password:** password
- **Departemen:** Keuangan

### Karyawan 3 (Agus - Desainer UI/UX)
- **Email:** agus@test.com
- **Password:** password
- **Departemen:** Design

## 📊 Data Dummy

Database sudah terisi dengan:
- 1 Mentor
- 3 Karyawan
- 8 Tugas dengan berbagai status (Belum, Progres, Selesai)
- 15 Aktivitas tugas

## 🗂️ Struktur Project

```
workly/
├── monitoring-karyawan/          # Backend Laravel
│   ├── app/
│   │   ├── Http/Controllers/
│   │   └── Models/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   └── routes/
│       └── api.php
├── frontend/                     # Frontend React
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.jsx
│   └── package.json
├── SETUP_DATABASE.bat           # Setup database otomatis
├── RUN_BACKEND.bat              # Jalankan backend
├── RUN_FRONTEND.bat             # Jalankan frontend
└── README.md                    # File ini
```

## 🔧 Troubleshooting

### Error: Database connection refused
**Solusi:**
1. Pastikan XAMPP MySQL sudah running
2. Cek konfigurasi di file `.env`
3. Pastikan database `workly` sudah dibuat

### Error: CORS
**Solusi:**
1. Pastikan backend running di port 8000
2. Cek file `config/cors.php` di Laravel
3. Clear cache: `php artisan config:clear`

### Error: Token mismatch
**Solusi:**
1. Clear cache Laravel: `php artisan config:clear`
2. Clear cache browser atau gunakan Incognito mode
3. Logout dan login kembali

### Error: npm install gagal
**Solusi:**
1. Hapus folder `node_modules` dan file `package-lock.json`
2. Jalankan `npm install` lagi
3. Pastikan Node.js versi 16 atau lebih baru

### Port sudah digunakan
**Solusi:**
- Backend: Gunakan port lain dengan `php artisan serve --port=8001`
- Frontend: Edit `vite.config.js` untuk mengubah port

## 📝 API Endpoints

### Authentication
- `POST /api/login` - Login
- `POST /api/logout` - Logout
- `GET /api/user` - Get current user

### Dashboard
- `GET /api/dashboard` - Get dashboard data (role-based)

### Tugas
- `GET /api/tugas` - Get all tugas (filtered by role)
- `POST /api/tugas` - Create tugas (Mentor only)
- `PUT /api/tugas/{id}/progress` - Update progress (Karyawan)
- `PUT /api/tugas/{id}/review` - Review tugas (Mentor)
- `DELETE /api/tugas/{id}` - Delete tugas (Mentor)

### Karyawan
- `GET /api/karyawan` - Get all karyawan (Mentor only)
- `POST /api/karyawan` - Create karyawan (Mentor only)
- `GET /api/karyawan/{id}` - Get karyawan detail
- `PUT /api/karyawan/{id}` - Update karyawan
- `DELETE /api/karyawan/{id}` - Delete karyawan

### Profile
- `GET /api/profile` - Get profile
- `PUT /api/profile` - Update profile
- `PUT /api/profile/password` - Update password

## 🎨 Teknologi yang Digunakan

### Backend:
- Laravel 11
- MySQL
- Laravel Sanctum (API Authentication)
- Carbon (Date manipulation)

### Frontend:
- React.js 19
- Vite
- React Router DOM
- Axios
- Recharts (Data visualization)
- Lucide React (Icons)
- Tailwind CSS

## 👨‍💻 Developer

Sistem ini dikembangkan sebagai bagian dari project monitoring dan visualisasi aktivitas tugas karyawan berbasis web.

## 📄 License

This project is for educational purposes.

---

**Selamat menggunakan Workly! 🎉**

Jika ada pertanyaan atau masalah, silakan hubungi developer.
