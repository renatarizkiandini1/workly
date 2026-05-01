<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tugas;
use App\Models\User;
use App\Models\TugasProgress;
use Carbon\Carbon;

class DataAwalSeeder extends Seeder
{
    public function run(): void
    {
        // Hapus data lama
        TugasProgress::truncate();
        Tugas::truncate();
        
        $mentor = User::where('role', 'Mentor')->first(); // Renata
        $karyawan = User::where('role', 'Karyawan')->first(); // Halim

        if (!$mentor || !$karyawan) {
            echo "User mentor atau karyawan tidak ditemukan!\n";
            return;
        }

        // Tugas yang dibuat tanggal 16 Maret (sesuai cerita awal)
        $tugas = Tugas::create([
            'mentor_id' => $mentor->user_id,
            'karyawan_id' => $karyawan->user_id,
            'judul_tugas' => 'Pengembangan Sistem Manajemen Inventory',
            'deskripsi_tugas' => 'Membuat sistem manajemen inventory untuk perusahaan dengan fitur CRUD produk, laporan stok, dan notifikasi stok minimum.',
            'tanggal_mulai' => '2024-03-16', // 16 Maret
            'tanggal_selesai' => '2024-03-25', // Deadline 25 Maret
            'deadline' => Carbon::create(2024, 3, 25, 23, 59, 59), // 25 Maret 2024
            'prioritas' => 'Tinggi',
            'instruksi' => [
                'Analisis kebutuhan sistem inventory',
                'Buat database design untuk produk dan stok',
                'Implementasi CRUD produk',
                'Buat fitur laporan stok',
                'Implementasi notifikasi stok minimum',
                'Testing dan dokumentasi'
            ],
            'workflow_status' => 'Assigned',
            'status' => 'Menunggu Diterima',
            'progres' => 0,
            'created_at' => Carbon::create(2024, 3, 16, 9, 0, 0), // 16 Maret 2024 jam 9 pagi
            'updated_at' => Carbon::create(2024, 3, 16, 9, 0, 0)
        ]);

        echo "✅ Data awal berhasil dibuat!\n";
        echo "📅 Tugas dibuat: 16 Maret 2024\n";
        echo "👨‍💼 Mentor: {$mentor->nama} (Renata)\n";
        echo "👨‍💻 Karyawan: {$karyawan->nama} (Halim)\n";
        echo "📋 Judul: {$tugas->judul_tugas}\n";
        echo "⏰ Deadline: 25 Maret 2024\n";
        echo "📊 Status: {$tugas->status}\n";
        echo "🔄 Workflow: {$tugas->workflow_status}\n";
        echo "\n";
        echo "Sekarang tanggal " . now()->format('d M Y') . " - ";
        
        if (now()->gt($tugas->deadline)) {
            $daysLate = now()->diffInDays($tugas->deadline);
            echo "Tugas sudah terlambat {$daysLate} hari dari deadline!\n";
        } else {
            $daysLeft = now()->diffInDays($tugas->deadline);
            echo "Masih ada {$daysLeft} hari sebelum deadline.\n";
        }
    }
}