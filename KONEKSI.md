# Koneksi Backend Laravel & Frontend React

## Setup yang Sudah Dibuat

### 1. Backend (Laravel)
- CORS sudah dikonfigurasi di `monitoring-karyawan/config/cors.php`
- API routes tersedia di `monitoring-karyawan/routes/api.php`
- Endpoint yang tersedia:
  - `GET /api/test` - Test koneksi
  - `POST /api/login` - Login
  - `GET /api/user` - Get user (protected)
  - `GET /api/dashboard` - Dashboard data (protected)
  - `GET /api/tugas` - List tugas (protected)
  - `POST /api/tugas` - Create tugas (protected)

### 2. Frontend (React)
- Axios configuration: `frontend/src/api/axios.js`
- API services: `frontend/src/api/services.js`
- Komponen contoh: Login & Dashboard

## Cara Menjalankan

### Backend (Laravel)
```bash
cd monitoring-karyawan
php artisan serve
```
Backend akan berjalan di: http://localhost:8000

### Frontend (React)
```bash
cd frontend
npm install
npm run dev
```
Frontend akan berjalan di: http://localhost:5173

## Cara Menggunakan API di React

### 1. Login
```javascript
import { authService } from '../api/services';

const handleLogin = async () => {
  try {
    const data = await authService.login('email@example.com', 'password');
    console.log(data);
  } catch (error) {
    console.error(error);
  }
};
```

### 2. Fetch Dashboard Data
```javascript
import { dashboardService } from '../api/services';

const fetchDashboard = async () => {
  try {
    const data = await dashboardService.getData();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
};
```

### 3. Fetch Tugas
```javascript
import { tugasService } from '../api/services';

const fetchTugas = async () => {
  try {
    const data = await tugasService.getAll();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
};
```

### 4. Custom API Call
```javascript
import api from '../api/axios';

const customCall = async () => {
  try {
    const response = await api.get('/custom-endpoint');
    console.log(response.data);
  } catch (error) {
    console.error(error);
  }
};
```

## Fitur yang Sudah Diimplementasi

1. **Axios Instance** - Konfigurasi base URL dan headers
2. **Token Management** - Otomatis menyimpan dan mengirim token
3. **Request Interceptor** - Menambahkan Bearer token ke setiap request
4. **Response Interceptor** - Handle 401 (unauthorized) otomatis
5. **Environment Variable** - URL backend bisa dikonfigurasi via .env
6. **Service Layer** - Fungsi-fungsi API yang siap pakai

## Troubleshooting

### CORS Error
Pastikan backend Laravel sudah running dan CORS sudah dikonfigurasi dengan benar di `config/cors.php`

### 401 Unauthorized
Pastikan token sudah tersimpan di localStorage setelah login

### Network Error
Pastikan backend berjalan di http://localhost:8000
