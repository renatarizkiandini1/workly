# Flowchart Alur Karyawan - Sistem Workly

## Deskripsi Alur
Flowchart ini menggambarkan alur kerja karyawan dalam sistem Workly, mulai dari login hingga logout, termasuk proses pengelolaan tugas dan pelaporan aktivitas.

## Flowchart

```mermaid
flowchart TD
    A([Mulai]) --> B[/Input Data Login/]
    B --> C{Validasi Akun}
    C -->|Tidak Valid| B
    C -->|Valid| D[Tampilkan Daftar Tugas]
    D --> E[Pilih Tugas]
    E --> F[Update Status Tugas]
    F --> G[/Isi Catatan Kendala dan Hasil/]
    G --> H[Simpan Laporan Aktivitas]
    H --> I[Tampilkan Progres Kerja]
    I --> J{Ingin Logout?}
    J -->|Tidak| D
    J -->|Ya| K([Selesai])
```

## Penjelasan Simbol

| Simbol | Bentuk | Fungsi |
|--------|--------|--------|
| `([])` | Terminator (Oval) | Mulai dan Selesai |
| `[/\]` | Parallelogram | Input/Output Data |
| `{}` | Diamond | Keputusan/Kondisi |
| `[]` | Rectangle | Proses |

## Detail Alur

### 1. **Mulai** (Terminator)
- Titik awal sistem karyawan

### 2. **Input Data Login** (Input/Output)
- Karyawan memasukkan email dan password
- Form login dengan validasi client-side

### 3. **Validasi Akun** (Keputusan)
- Sistem memverifikasi kredensial login
- Mengecek kecocokan email dan password di database
- **Jika Tidak Valid**: Kembali ke halaman login
- **Jika Valid**: Lanjut ke dashboard

### 4. **Tampilkan Daftar Tugas** (Proses)
- Sistem menampilkan tugas yang diberikan mentor
- Filter berdasarkan karyawan yang login
- Menampilkan status dan prioritas tugas

### 5. **Pilih Tugas** (Proses)
- Karyawan memilih tugas dari daftar
- Membuka detail tugas dan workflow

### 6. **Update Status Tugas** (Proses)
- Karyawan mengubah status progres tugas
- Menggunakan workflow: Assigned → Acknowledged → In Progress → Submitted

### 7. **Isi Catatan Kendala dan Hasil** (Input/Output)
- Karyawan mengisi laporan aktivitas
- Mencatat kendala yang dihadapi
- Menjelaskan hasil pekerjaan yang telah diselesaikan

### 8. **Simpan Laporan Aktivitas** (Proses)
- Sistem menyimpan data laporan ke database
- Update progres tugas dan catatan karyawan

### 9. **Tampilkan Progres Kerja** (Proses)
- Sistem menampilkan perkembangan tugas
- Visualisasi progres dalam bentuk persentase
- Riwayat aktivitas dan timeline

### 10. **Ingin Logout?** (Keputusan)
- Opsi untuk keluar dari sistem
- **Jika Tidak**: Kembali ke daftar tugas untuk aktivitas lanjutan
- **Jika Ya**: Proses logout dan selesai

### 11. **Selesai** (Terminator)
- Akhir dari sesi karyawan
- Token dihapus dan kembali ke halaman login

## Fitur Keamanan dalam Alur

1. **Validasi Login**: Autentikasi dengan token JWT
2. **Session Management**: Menggunakan sessionStorage untuk keamanan
3. **Input Validation**: Validasi semua input untuk mencegah SSRF
4. **Auto Logout**: Logout otomatis jika token expired

## Implementasi dalam Kode

Alur ini diimplementasikan dalam:
- **Login**: `src/pages/Login.jsx`
- **Dashboard**: `src/pages/karyawan/Dashboard.jsx`
- **Tugas**: `src/pages/karyawan/TugasSaya.jsx`
- **Services**: `src/api/services.js`