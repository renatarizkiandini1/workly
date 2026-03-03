# 📖 DOKUMENTASI WORKLY - INDEX

Selamat datang di Sistem Monitoring dan Visualisasi Aktivitas Tugas Karyawan!

## 🎯 Mulai Dari Sini

### Baru Pertama Kali?
👉 **[QUICK_START.md](QUICK_START.md)** - Panduan 5 menit untuk setup dan jalankan aplikasi

### Butuh Panduan Detail?
👉 **[SETUP_LENGKAP.md](SETUP_LENGKAP.md)** - Panduan lengkap step-by-step dengan troubleshooting

### Ingin Tahu Apa Saja yang Sudah Diperbaiki?
👉 **[RINGKASAN_PERBAIKAN.md](RINGKASAN_PERBAIKAN.md)** - Daftar lengkap perbaikan dan fitur

---

## 📚 Dokumentasi Teknis

### Untuk Developer
- **[README.md](README.md)** - Dokumentasi utama project
- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Dokumentasi API lengkap dengan contoh request/response
- **[DATABASE_SETUP.md](DATABASE_SETUP.md)** - Cara setup database

### Testing API
- **[Workly_API.postman_collection.json](Workly_API.postman_collection.json)** - Import ke Postman untuk testing

---

## 🛠️ Tools & Scripts

### Setup & Running
- **SETUP_DATABASE.bat** - Setup database otomatis
- **RUN_BACKEND.bat** - Jalankan Laravel backend
- **RUN_FRONTEND.bat** - Jalankan React frontend
- **CEK_SISTEM.bat** - Cek status sistem (PHP, Composer, Node, MySQL)

### Database
- **monitoring-karyawan/database/workly_setup.sql** - SQL script untuk setup manual

---

## 🔐 Akun Login Default

### Mentor (Full Access)
```
Email: mentor@test.com
Password: Ren1234
```

### Karyawan 1 - IT Department
```
Email: budi@test.com
Password: Bud1234
```

### Karyawan 2 - Finance Department
```
Email: siti@test.com
Password: password
```

### Karyawan 3 - Design Department
```
Email: agus@test.com
Password: password
```

---

## 📊 Fitur Utama

### Dashboard Mentor
- Statistik tugas (Total, Progres, Selesai, Belum)
- Grafik performa karyawan (Bar Chart)
- Pie chart distribusi status tugas
- Daftar tugas terbaru

### Dashboard Karyawan
- Statistik tugas personal
- Rata-rata skor penilaian
- Grafik penyelesaian tugas per bulan
- Daftar tugas yang ditugaskan

### Manajemen Tugas
- Create, Read, Update, Delete tugas
- Update progress tugas
- Review dan scoring tugas
- Filter tugas berdasarkan role

### Manajemen Karyawan
- CRUD karyawan (Mentor only)
- View detail karyawan dengan statistik
- Manajemen data karyawan

### Profile Management
- View dan update profile
- Change password dengan validasi

---

## 🏗️ Struktur Project

```
workly/
├── monitoring-karyawan/     # Backend Laravel
│   ├── app/
│   ├── database/
│   ├── routes/
│   └── .env
├── frontend/                # Frontend React
│   ├── src/
│   ├── public/
│   └── package.json
├── QUICK_START.md          # ⭐ Start here!
├── SETUP_LENGKAP.md        # Panduan detail
├── README.md               # Dokumentasi utama
├── API_DOCUMENTATION.md    # API docs
└── *.bat                   # Automation scripts
```

---

## 🆘 Butuh Bantuan?

### Troubleshooting
Lihat bagian **Troubleshooting** di:
- [SETUP_LENGKAP.md](SETUP_LENGKAP.md#-troubleshooting)
- [README.md](README.md#-troubleshooting)

### Error Logs
- Backend: `monitoring-karyawan/storage/logs/laravel.log`
- Frontend: Browser Developer Console (F12)

### Common Issues
1. **MySQL tidak connect** → Start MySQL di XAMPP
2. **Port sudah digunakan** → Ganti port di config
3. **Login gagal** → Pastikan database sudah di-seed
4. **CORS error** → Pastikan backend running di port 8000

---

## 🎓 Learning Resources

### Laravel
- [Laravel Documentation](https://laravel.com/docs)
- [Laravel Sanctum](https://laravel.com/docs/sanctum)

### React
- [React Documentation](https://react.dev)
- [React Router](https://reactrouter.com)
- [Recharts](https://recharts.org)

---

## 📝 Changelog

### Version 1.0 (Current)
- ✅ Complete backend API with Laravel
- ✅ Complete frontend with React.js
- ✅ Authentication & Authorization
- ✅ Dashboard with real-time data
- ✅ Task management system
- ✅ Employee management
- ✅ Profile management
- ✅ Data visualization (Charts)
- ✅ Complete documentation
- ✅ Automation scripts

---

## 🎯 Roadmap (Future)

- [ ] Real-time notifications
- [ ] File upload untuk hasil tugas
- [ ] Export data ke Excel/PDF
- [ ] Email notifications
- [ ] Advanced analytics
- [ ] Mobile responsive improvements
- [ ] Dark mode

---

## 👨‍💻 Tech Stack

### Backend
- Laravel 11
- MySQL
- Laravel Sanctum
- Carbon

### Frontend
- React.js 19
- Vite
- React Router DOM
- Axios
- Recharts
- Tailwind CSS
- Lucide React

---

## 📄 License

Educational purposes only.

---

**Happy Coding! 🚀**

Jika ada pertanyaan, silakan buka issue atau hubungi developer.
