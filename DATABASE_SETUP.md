# Setup Database Workly

## Cara 1: Menggunakan File SQL (Recommended)

1. Buka phpMyAdmin atau MySQL Command Line
2. Import file `database/workly_setup.sql`
3. Jalankan perintah berikut di terminal Laravel:

```bash
cd monitoring-karyawan
php artisan db:seed
```

## Cara 2: Menggunakan Laravel Migration

1. Pastikan database `workly` sudah dibuat di MySQL
2. Jalankan perintah berikut:

```bash
cd monitoring-karyawan
php artisan migrate:fresh --seed
```

## Data Login Default

### Mentor
- Email: mentor@test.com
- Password: Ren1234

### Karyawan 1
- Email: budi@test.com
- Password: Bud1234

### Karyawan 2
- Email: siti@test.com
- Password: password

### Karyawan 3
- Email: agus@test.com
- Password: password

## Menjalankan Backend (Laravel)

```bash
cd monitoring-karyawan
php artisan serve
```

Backend akan berjalan di: http://localhost:8000

## Menjalankan Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Frontend akan berjalan di: http://localhost:5173

## Troubleshooting

### Error: Database connection refused
- Pastikan XAMPP MySQL sudah running
- Cek file `.env` di folder `monitoring-karyawan`
- Pastikan DB_DATABASE=workly, DB_USERNAME=root, DB_PASSWORD=

### Error: CORS
- Pastikan backend sudah running di port 8000
- Cek file `config/cors.php` di Laravel

### Error: Token mismatch
- Clear cache Laravel: `php artisan config:clear`
- Clear cache browser atau gunakan Incognito mode
