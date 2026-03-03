# Flowchart Alur Mentor - Sistem Workly

## Deskripsi Alur
Flowchart ini menggambarkan alur kerja mentor dalam sistem Workly, mulai dari login hingga logout, termasuk proses pengelolaan tugas, visualisasi data, dan monitoring performa karyawan.

## Flowchart

```mermaid
flowchart TD
    A([Mulai]) --> B[/Input Data Login/]
    B --> C{Validasi Akun}
    C -->|Tidak Valid| B
    C -->|Valid| D[Tampilkan Halaman Utama]
    D --> E[Kelola Tugas]
    E --> F[/Input Data Tugas/]
    F --> G[Simpan Data Tugas]
    G --> H[/Input Parameter Filter/]
    H --> I[Proses Visualisasi Data]
    I --> J[Tampilkan Dashboard]
    J --> K{Ingin Logout?}
    K -->|Tidak| D
    K -->|Ya| L([Selesai])
```

## Penjelasan Simbol

| Simbol | Bentuk | Fungsi |
|--------|--------|--------|
| `([])` | Terminator (Oval) | Mulai dan Selesai |
| `[/\]` | Parallelogram | Input/Output Data |
| `{}` | Diamond | Keputusan/Kondisi |
| `[]` | Rectangle | Proses |

## Detail Alur Mentor

### 1. **Mulai** (Terminator)
- Titik awal sistem mentor

### 2. **Input Data Login** (Input/Output)
- Mentor memasukkan email dan password
- Form login dengan validasi client-side
- Kredensial dikirim ke server untuk verifikasi

### 3. **Validasi Akun** (Keputusan)
- Sistem memverifikasi kredensial login
- Mengecek role pengguna adalah "mentor"
- Mengecek kecocokan email dan password di database
- **Jika Tidak Valid**: Kembali ke halaman login
- **Jika Valid**: Lanjut ke dashboard mentor

### 4. **Tampilkan Halaman Utama** (Proses)
- Sistem menampilkan dashboard mentor
- Menampilkan menu navigasi utama
- Menampilkan ringkasan statistik karyawan
- Menampilkan tugas-tugas terbaru

### 5. **Kelola Tugas** (Proses)
- Mentor membuka menu "Kelola Tugas"
- Menampilkan daftar tugas yang telah dibuat
- Opsi untuk membuat tugas baru atau mengedit tugas existing

### 6. **Input Data Tugas** (Input/Output)
- Mentor memasukkan informasi tugas:
  - Judul tugas
  - Deskripsi tugas
  - Deadline
  - Penugasan karyawan
  - Prioritas
  - Instruksi kerja

### 7. **Simpan Data Tugas** (Proses)
- Sistem memvalidasi data tugas
- Menyimpan data ke database
- Mengirim notifikasi ke karyawan yang ditugaskan
- Menampilkan konfirmasi penyimpanan

### 8. **Input Parameter Filter** (Input/Output)
- Mentor memasukkan kriteria filter:
  - Status tugas (Belum, Progres, Selesai)
  - Periode waktu (tanggal mulai - tanggal akhir)
  - Karyawan tertentu
  - Prioritas tugas
  - Departemen

### 9. **Proses Visualisasi Data** (Proses)
- Sistem memproses data berdasarkan filter
- Menganalisis progres dan performa karyawan
- Menghitung statistik:
  - Jumlah tugas selesai/belum selesai
  - Rata-rata waktu penyelesaian
  - Performa per karyawan
  - Tingkat ketepatan deadline

### 10. **Tampilkan Dashboard** (Proses)
- Sistem menampilkan visualisasi data dalam bentuk:
  - Grafik batang (progress tugas)
  - Grafik pie (distribusi status)
  - Tabel statistik performa
  - Timeline progres
  - Heatmap aktivitas karyawan

### 11. **Ingin Logout?** (Keputusan)
- Opsi untuk keluar dari sistem
- **Jika Tidak**: Kembali ke halaman utama untuk aktivitas lanjutan
- **Jika Ya**: Proses logout

### 12. **Selesai** (Terminator)
- Akhir dari sesi mentor
- Token dihapus dan kembali ke halaman login

## Fitur Keamanan dalam Alur

1. **Validasi Login**: Autentikasi dengan token JWT
2. **Role-Based Access**: Hanya mentor yang dapat mengakses menu ini
3. **Session Management**: Menggunakan sessionStorage untuk keamanan
4. **Input Validation**: Validasi semua input data tugas
5. **Auto Logout**: Logout otomatis jika token expired

## Implementasi dalam Kode

Alur ini diimplementasikan dalam:
- **Login**: `src/pages/Login.jsx`
- **Dashboard Mentor**: `src/pages/mentor/Dashboard.jsx`
- **Kelola Tugas**: `src/pages/mentor/KelolaTugas.jsx`
- **Buat/Edit Tugas**: `src/pages/mentor/BuatTugas.jsx`
- **Services**: `src/api/services.js`
- **Visualisasi**: `src/components/charts/` (Recharts components)

## Data Flow

```
Login → Validasi → Dashboard Mentor
                        ↓
                   Kelola Tugas
                        ↓
                   Input Tugas → Simpan
                        ↓
                   Input Filter
                        ↓
                   Visualisasi Data
                        ↓
                   Dashboard Analytics
                        ↓
                   Logout? → Ya/Tidak
```

## Fitur Tambahan

### Dashboard Analytics
- Real-time monitoring progres tugas
- Notifikasi tugas yang mendekati deadline
- Laporan performa karyawan
- Export data ke format PDF/Excel

### Kelola Tugas
- CRUD operations (Create, Read, Update, Delete)
- Bulk assignment ke multiple karyawan
- Template tugas untuk reusability
- Workflow automation

### Filter & Visualisasi
- Advanced filtering dengan multiple criteria
- Custom date range selection
- Export filtered data
- Scheduled reports