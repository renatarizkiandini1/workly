<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tugas;
use App\Models\User;
use Carbon\Carbon;

class TugasSeeder extends Seeder
{
    public function run(): void
    {
        $mentor = User::where('role', 'Mentor')->first();
        $karyawan = User::where('role', 'Karyawan')->get();

        if ($mentor && $karyawan->count() > 2) {
            Tugas::create([
                'mentor_id' => $mentor->user_id,
                'karyawan_id' => $karyawan[0]->user_id,
                'judul_tugas' => 'Analisis Data Penjualan Q1',
                'deskripsi_tugas' => 'Melakukan analisis mendalam terhadap data penjualan kuartal pertama untuk mengidentifikasi tren dan pola pembelian.',
                'instruksi' => [
                    'Kumpulkan data penjualan dari sistem',
                    'Buat visualisasi data menggunakan chart',
                    'Analisis tren penjualan per kategori',
                    'Buat laporan ringkasan dan rekomendasi'
                ],
                'prioritas' => 'Tinggi',
                'tanggal_mulai' => Carbon::now()->toDateString(),
                'tanggal_selesai' => Carbon::now()->addDays(7)->toDateString(),
                'deadline' => Carbon::now()->addDays(7)->addHours(17),
                'status' => 'Belum'
            ]);

            Tugas::create([
                'mentor_id' => $mentor->user_id,
                'karyawan_id' => $karyawan[1]->user_id,
                'judul_tugas' => 'Update Website Company Profile',
                'deskripsi_tugas' => 'Memperbarui konten website company profile dengan informasi terbaru dan design yang lebih modern.',
                'instruksi' => [
                    'Review konten website yang ada',
                    'Siapkan konten baru sesuai brief',
                    'Update design dan layout',
                    'Test responsiveness di berbagai device'
                ],
                'prioritas' => 'Normal',
                'tanggal_mulai' => Carbon::now()->toDateString(),
                'tanggal_selesai' => Carbon::now()->addDays(5)->toDateString(),
                'deadline' => Carbon::now()->addDays(5)->addHours(16),
                'status' => 'Progres'
            ]);

            Tugas::create([
                'mentor_id' => $mentor->user_id,
                'karyawan_id' => $karyawan[2]->user_id,
                'judul_tugas' => 'Desain UI Dashboard',
                'deskripsi_tugas' => 'Membuat desain UI untuk dashboard admin yang user-friendly dan modern.',
                'instruksi' => [
                    'Riset referensi desain dashboard',
                    'Buat wireframe low-fidelity',
                    'Desain high-fidelity mockup',
                    'Buat prototype interaktif'
                ],
                'prioritas' => 'Normal',
                'tanggal_mulai' => Carbon::now()->toDateString(),
                'tanggal_selesai' => Carbon::now()->addDays(10)->toDateString(),
                'deadline' => Carbon::now()->addDays(10)->addHours(15),
                'status' => 'Selesai'
            ]);
        }
    }
}