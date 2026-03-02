# Backend Login - Setup & Testing

## Setup Database

1. **Jalankan Migration**
```bash
cd monitoring-karyawan
php artisan migrate
```

2. **Jalankan Seeder (Buat User Dummy)**
```bash
php artisan db:seed
```

User yang dibuat:
- **Mentor**: 
  - Email: `mentor@perusahaan.com`
  - Password: `password123`
  
- **Karyawan**: 
  - Email: `budi@perusahaan.com`
  - Password: `password123`

## Jalankan Server

```bash
php artisan serve
```

Server berjalan di: `http://localhost:8000`

## API Endpoints

### 1. Login (POST)
**URL**: `http://localhost:8000/api/login`

**Body**:
```json
{
  "email": "mentor@perusahaan.com",
  "password": "password123"
}
```

**Response Success**:
```json
{
  "status": true,
  "message": "Login berhasil",
  "token": "1|xxxxxxxxxxxxx",
  "user": {
    "user_id": 1,
    "nama": "Bapak Mentor Proyek",
    "email": "mentor@perusahaan.com",
    "role": "Mentor"
  }
}
```

**Response Error**:
```json
{
  "status": false,
  "message": "Email atau password salah"
}
```

### 2. Logout (POST) - Protected
**URL**: `http://localhost:8000/api/logout`

**Headers**:
```
Authorization: Bearer {token}
```

**Response**:
```json
{
  "status": true,
  "message": "Logout berhasil"
}
```

### 3. Get User (GET) - Protected
**URL**: `http://localhost:8000/api/user`

**Headers**:
```
Authorization: Bearer {token}
```

## Test dengan Postman/Thunder Client

1. **Test Login**:
   - Method: POST
   - URL: `http://localhost:8000/api/login`
   - Body (JSON):
     ```json
     {
       "email": "mentor@perusahaan.com",
       "password": "password123"
     }
     ```

2. **Copy Token** dari response

3. **Test Get User**:
   - Method: GET
   - URL: `http://localhost:8000/api/user`
   - Headers: `Authorization: Bearer {paste_token_here}`

## Integrasi dengan Frontend React

Frontend sudah siap menggunakan API ini melalui:
```javascript
import { authService } from '../api/services';

// Login
const data = await authService.login('mentor@perusahaan.com', 'password123');
```

Token otomatis disimpan di localStorage dan dikirim di setiap request.
