# 📚 DOKUMENTASI API WORKLY

Base URL: `http://localhost:8000/api`

## 🔐 Authentication

### Login
**Endpoint:** `POST /login`

**Request Body:**
```json
{
  "email": "mentor@test.com",
  "password": "Ren1234"
}
```

**Response Success (200):**
```json
{
  "status": true,
  "message": "Login berhasil",
  "token": "1|abc123...",
  "user": {
    "user_id": 1,
    "nama": "Renata Rizki Andini",
    "email": "mentor@test.com",
    "role": "Mentor"
  }
}
```

**Response Error (401):**
```json
{
  "status": false,
  "message": "Email atau password salah"
}
```

---

### Logout
**Endpoint:** `POST /logout`

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": true,
  "message": "Logout berhasil"
}
```

---

### Get Current User
**Endpoint:** `GET /user`

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": true,
  "data": {
    "user_id": 1,
    "username": "Renata",
    "nama": "Renata Rizki Andini",
    "email": "mentor@test.com",
    "role": "Mentor",
    "jabatan": "Senior Mentor",
    "departemen": "Management"
  }
}
```

---

## 📊 Dashboard

### Get Dashboard Data
**Endpoint:** `GET /dashboard`

**Headers:**
```
Authorization: Bearer {token}
```

**Response untuk Mentor (200):**
```json
{
  "status": true,
  "data": {
    "summary": {
      "totalTugas": 8,
      "sedangDikerjakan": 3,
      "selesai": 2,
      "belum": 3
    },
    "performaKaryawan": [
      {
        "name": "Budi Santoso",
        "Selesai": 50,
        "Progres": 30
      }
    ],
    "tugasTerbaru": [...]
  }
}
```

**Response untuk Karyawan (200):**
```json
{
  "status": true,
  "data": {
    "overview": {
      "tugasAktif": 2,
      "tugasSelesai": 1,
      "tugasBelum": 1,
      "totalTugas": 4,
      "rataRataSkor": 92.5
    },
    "tugasTerbaru": [...],
    "dataGrafik": [
      { "bulan": "Jan", "penyelesaian": 5 },
      { "bulan": "Feb", "penyelesaian": 8 }
    ]
  }
}
```

---

## 📋 Tugas

### Get All Tugas
**Endpoint:** `GET /tugas`

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": true,
  "message": "Daftar Tugas Berhasil Diambil",
  "data": [
    {
      "tugas_id": 1,
      "judul_tugas": "Analisis Data Penjualan Q1 2024",
      "deskripsi_tugas": "Melakukan analisis...",
      "status": "Progres",
      "prioritas": "Tinggi",
      "progres": 65,
      "deadline": "2024-03-15T00:00:00.000000Z",
      "mentor": {
        "user_id": 1,
        "nama": "Renata Rizki Andini"
      },
      "karyawan": {
        "user_id": 2,
        "nama": "Budi Santoso"
      }
    }
  ]
}
```

---

### Create Tugas (Mentor Only)
**Endpoint:** `POST /tugas`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "judul_tugas": "Membuat Laporan Bulanan",
  "deskripsi_tugas": "Membuat laporan keuangan bulan Maret",
  "karyawan_id": 3,
  "prioritas": "Tinggi",
  "deadline": "2024-04-01 17:00:00",
  "instruksi": [
    "Gunakan template yang sudah ada",
    "Include grafik perbandingan",
    "Submit sebelum deadline"
  ]
}
```

**Response Success (201):**
```json
{
  "status": true,
  "message": "Tugas Berhasil Dibuat",
  "data": {
    "tugas_id": 9,
    "judul_tugas": "Membuat Laporan Bulanan",
    "status": "Belum",
    "progres": 0,
    ...
  }
}
```

**Response Error (422):**
```json
{
  "status": false,
  "message": "Validasi gagal",
  "errors": {
    "deadline": ["Deadline harus setelah waktu sekarang"]
  }
}
```

---

### Update Progress (Karyawan Only)
**Endpoint:** `PUT /tugas/{id}/progress`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "progres": 75,
  "catatan_karyawan": "Sudah selesai 75%, tinggal finalisasi"
}
```

**Response (200):**
```json
{
  "status": true,
  "message": "Progress berhasil diupdate",
  "data": {
    "tugas_id": 1,
    "progres": 75,
    "status": "Progres",
    "catatan_karyawan": "Sudah selesai 75%, tinggal finalisasi"
  }
}
```

---

### Review Tugas (Mentor Only)
**Endpoint:** `PUT /tugas/{id}/review`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "catatan_mentor": "Pekerjaan bagus, sesuai ekspektasi",
  "skor": 95,
  "status": "Selesai"
}
```

**Response (200):**
```json
{
  "status": true,
  "message": "Review berhasil disimpan",
  "data": {
    "tugas_id": 1,
    "catatan_mentor": "Pekerjaan bagus, sesuai ekspektasi",
    "skor": 95,
    "status": "Selesai"
  }
}
```

---

### Delete Tugas (Mentor Only)
**Endpoint:** `DELETE /tugas/{id}`

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": true,
  "message": "Tugas berhasil dihapus"
}
```

---

## 👥 Karyawan (Mentor Only)

### Get All Karyawan
**Endpoint:** `GET /karyawan`

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": true,
  "message": "Data karyawan berhasil diambil",
  "data": [
    {
      "user_id": 2,
      "nama": "Budi Santoso",
      "email": "budi@test.com",
      "jabatan": "Analis Data",
      "departemen": "IT",
      "total_tugas": 3,
      "tugas_selesai": 1,
      "tugas_progres": 2,
      "tugas_belum": 0
    }
  ]
}
```

---

### Create Karyawan
**Endpoint:** `POST /karyawan`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "username": "john_doe",
  "nama": "John Doe",
  "email": "john@test.com",
  "password": "password123",
  "jabatan": "Developer",
  "departemen": "IT",
  "alamat": "Jakarta",
  "telepon": "+62 812-3456-7890"
}
```

**Response (201):**
```json
{
  "status": true,
  "message": "Karyawan berhasil ditambahkan",
  "data": {
    "user_id": 5,
    "username": "john_doe",
    "nama": "John Doe",
    "email": "john@test.com",
    "role": "Karyawan"
  }
}
```

---

### Get Karyawan Detail
**Endpoint:** `GET /karyawan/{id}`

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": true,
  "message": "Detail karyawan berhasil diambil",
  "data": {
    "user_id": 2,
    "nama": "Budi Santoso",
    "email": "budi@test.com",
    "jabatan": "Analis Data",
    "total_tugas": 3,
    "tugas_selesai": 1,
    "tugasKaryawan": [...]
  }
}
```

---

### Update Karyawan
**Endpoint:** `PUT /karyawan/{id}`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "username": "budi_santoso",
  "nama": "Budi Santoso",
  "email": "budi.new@test.com",
  "jabatan": "Senior Analis Data",
  "departemen": "IT",
  "alamat": "Jakarta Selatan",
  "telepon": "+62 812-3456-7890",
  "password": "newpassword123"
}
```

**Response (200):**
```json
{
  "status": true,
  "message": "Data karyawan berhasil diperbarui",
  "data": {...}
}
```

---

### Delete Karyawan
**Endpoint:** `DELETE /karyawan/{id}`

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": true,
  "message": "Karyawan berhasil dihapus"
}
```

---

## 👤 Profile

### Get Profile
**Endpoint:** `GET /profile`

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "status": true,
  "data": {
    "user_id": 2,
    "username": "Budi",
    "nama": "Budi Santoso",
    "email": "budi@test.com",
    "role": "Karyawan",
    "jabatan": "Analis Data",
    "alamat": "Jakarta Selatan",
    "telepon": "+62 812-3456-7890",
    "departemen": "IT"
  }
}
```

---

### Update Profile
**Endpoint:** `PUT /profile`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "nama": "Budi Santoso Updated",
  "email": "budi.new@test.com",
  "telepon": "+62 812-9999-9999",
  "alamat": "Jakarta Pusat",
  "jabatan": "Senior Analis",
  "departemen": "IT"
}
```

**Response (200):**
```json
{
  "status": true,
  "message": "Profile berhasil diperbarui",
  "data": {...}
}
```

---

### Update Password
**Endpoint:** `PUT /profile/password`

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "old_password": "Bud1234",
  "new_password": "newpassword123",
  "new_password_confirmation": "newpassword123"
}
```

**Response Success (200):**
```json
{
  "status": true,
  "message": "Password berhasil diubah"
}
```

**Response Error (400):**
```json
{
  "status": false,
  "message": "Password lama tidak sesuai"
}
```

---

## 🔒 Error Responses

### 401 Unauthorized
```json
{
  "message": "Unauthenticated."
}
```

### 403 Forbidden
```json
{
  "status": false,
  "message": "Anda tidak memiliki akses untuk tugas ini"
}
```

### 404 Not Found
```json
{
  "status": false,
  "message": "Tugas tidak ditemukan"
}
```

### 422 Validation Error
```json
{
  "status": false,
  "message": "Validasi gagal",
  "errors": {
    "email": ["The email field is required."],
    "password": ["The password must be at least 5 characters."]
  }
}
```

---

## 📝 Notes

1. Semua endpoint kecuali `/login` memerlukan token authentication
2. Token didapat dari response login dan disimpan di localStorage
3. Token dikirim via header: `Authorization: Bearer {token}`
4. Role-based access: Mentor dan Karyawan punya akses berbeda
5. Validasi dilakukan di backend untuk semua input
