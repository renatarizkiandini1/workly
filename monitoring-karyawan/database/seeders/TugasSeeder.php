<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tugas;
use Carbon\Carbon;

class TugasSeeder extends Seeder
{
    public function run(): void
    {
        $tugas = [
            [
                'mentor_id' => 1,
                'karyawan_id' => 2,
                'judul_tugas' => 'Analisis Data Penjualan Q1 2024',
                'deskripsi_tugas' => 'Melakukan analisis mendalam terhadap data penjualan kuartal pertama 2024, membuat visualisasi dan laporan insights',
                'tanggal_mulai' => Carbon::now()->subDays(10)->toDateString(),
                'tanggal_selesai' => Carbon::now()->addDays(5)->toDateString(),
                'deadline' => Carbon::now()->addDays(5),
                'status' => 'Progres',
                'workflow_status' => 'In Progress',
                'prioritas' => 'Tinggi',
                'instruksi' => json_encode(['Gunakan Python untuk analisis', 'Buat dashboard interaktif', 'Presentasikan hasil']),
                'kpi' => json_encode(['Akurasi data 100%', 'Minimal 5 insights', '3 visualisasi chart']),
                'standar_output' => 'Laporan PDF lengkap dengan dashboard interaktif',
                'progres' => 65,
                'catatan_karyawan' => 'Sudah selesai analisis awal, sedang membuat visualisasi',
                'acknowledged_at' => Carbon::now()->subDays(9),
                'started_at' => Carbon::now()->subDays(8),
            ],
            [
                'mentor_id' => 1,
                'karyawan_id' => 3,
                'judul_tugas' => 'Audit Laporan Keuangan Bulanan',
                'deskripsi_tugas' => 'Review dan audit laporan keuangan bulan Februari 2024',
                'tanggal_mulai' => Carbon::now()->subDays(5)->toDateString(),
                'tanggal_selesai' => Carbon::now()->addDays(3)->toDateString(),
                'deadline' => Carbon::now()->addDays(3),
                'status' => 'Progres',
                'prioritas' => 'Tinggi',
                'instruksi' => json_encode(['Periksa semua transaksi', 'Cocokkan dengan bukti', 'Buat laporan audit']),
                'progres' => 40,
                'catatan_karyawan' => 'Masih dalam proses review transaksi',
            ],
            [
                'mentor_id' => 1,
                'karyawan_id' => 4,
                'judul_tugas' => 'Redesign Landing Page Website',
                'deskripsi_tugas' => 'Membuat desain ulang landing page dengan konsep modern dan user-friendly',
                'tanggal_mulai' => Carbon::now()->subDays(15)->toDateString(),
                'tanggal_selesai' => Carbon::now()->subDays(2)->toDateString(),
                'deadline' => Carbon::now()->subDays(2),
                'status' => 'Selesai',
                'prioritas' => 'Normal',
                'instruksi' => json_encode(['Gunakan Figma', 'Ikuti brand guidelines', 'Buat 3 variasi desain']),
                'progres' => 100,
                'tanggal_submit' => Carbon::now()->subDays(2),
                'catatan_karyawan' => 'Desain sudah selesai dan telah disetujui',
                'catatan_mentor' => 'Desain sangat bagus, sesuai ekspektasi',
                'skor' => 95,
            ],
            [
                'mentor_id' => 1,
                'karyawan_id' => 2,
                'judul_tugas' => 'Implementasi Machine Learning Model',
                'deskripsi_tugas' => 'Membuat dan mengimplementasikan model prediksi customer churn',
                'tanggal_mulai' => Carbon::now()->toDateString(),
                'tanggal_selesai' => Carbon::now()->addDays(14)->toDateString(),
                'deadline' => Carbon::now()->addDays(14),
                'status' => 'Belum',
                'workflow_status' => 'Assigned',
                'prioritas' => 'Normal',
                'instruksi' => json_encode(['Gunakan dataset yang sudah disediakan', 'Test berbagai algoritma', 'Dokumentasikan hasil']),
                'kpi' => json_encode(['Akurasi minimal 85%', 'Dokumentasi lengkap', 'Model dapat di-deploy']),
                'standar_output' => 'Model ML yang siap production dengan dokumentasi',
                'progres' => 0,
            ],
            [
                'mentor_id' => 1,
                'karyawan_id' => 3,
                'judul_tugas' => 'Rekonsiliasi Bank Januari 2024',
                'deskripsi_tugas' => 'Melakukan rekonsiliasi antara catatan perusahaan dengan laporan bank',
                'tanggal_mulai' => Carbon::now()->subDays(20)->toDateString(),
                'tanggal_selesai' => Carbon::now()->subDays(10)->toDateString(),
                'deadline' => Carbon::now()->subDays(10),
                'status' => 'Selesai',
                'prioritas' => 'Tinggi',
                'instruksi' => json_encode(['Cocokkan semua transaksi', 'Identifikasi selisih', 'Buat jurnal penyesuaian']),
                'progres' => 100,
                'tanggal_submit' => Carbon::now()->subDays(10),
                'catatan_karyawan' => 'Rekonsiliasi selesai, semua sudah balance',
                'catatan_mentor' => 'Pekerjaan rapi dan tepat waktu',
                'skor' => 90,
            ],
            [
                'mentor_id' => 1,
                'karyawan_id' => 4,
                'judul_tugas' => 'Desain UI Mobile App',
                'deskripsi_tugas' => 'Membuat desain antarmuka untuk aplikasi mobile monitoring karyawan',
                'tanggal_mulai' => Carbon::now()->subDays(3)->toDateString(),
                'tanggal_selesai' => Carbon::now()->addDays(10)->toDateString(),
                'deadline' => Carbon::now()->addDays(10),
                'status' => 'Progres',
                'prioritas' => 'Normal',
                'instruksi' => json_encode(['Buat wireframe dulu', 'Desain untuk iOS dan Android', 'Perhatikan accessibility']),
                'progres' => 30,
                'catatan_karyawan' => 'Wireframe sudah selesai, mulai desain high-fidelity',
            ],
            [
                'mentor_id' => 1,
                'karyawan_id' => 2,
                'judul_tugas' => 'Database Optimization',
                'deskripsi_tugas' => 'Optimasi query database untuk meningkatkan performa aplikasi',
                'tanggal_mulai' => Carbon::now()->addDays(2)->toDateString(),
                'tanggal_selesai' => Carbon::now()->addDays(7)->toDateString(),
                'deadline' => Carbon::now()->addDays(7),
                'status' => 'Belum',
                'prioritas' => 'Rendah',
                'instruksi' => json_encode(['Identifikasi slow queries', 'Tambahkan index yang diperlukan', 'Test performa sebelum dan sesudah']),
                'progres' => 0,
            ],
            [
                'mentor_id' => 1,
                'karyawan_id' => 3,
                'judul_tugas' => 'Penyusunan Budget 2024',
                'deskripsi_tugas' => 'Menyusun rencana anggaran perusahaan untuk tahun 2024',
                'tanggal_mulai' => Carbon::now()->subDays(8)->toDateString(),
                'tanggal_selesai' => Carbon::now()->addDays(2)->toDateString(),
                'deadline' => Carbon::now()->addDays(2),
                'status' => 'Progres',
                'prioritas' => 'Tinggi',
                'instruksi' => json_encode(['Analisis budget tahun lalu', 'Proyeksikan kebutuhan', 'Konsultasi dengan departemen terkait']),
                'progres' => 70,
                'catatan_karyawan' => 'Sudah selesai draft, menunggu approval dari departemen',
            ],
        ];

        foreach ($tugas as $data) {
            Tugas::create($data);
        }
    }
}
