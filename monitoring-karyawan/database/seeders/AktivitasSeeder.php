<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Aktivitas;
use Carbon\Carbon;

class AktivitasSeeder extends Seeder
{
    public function run(): void
    {
        $aktivitas = [
            [
                'tugas_id' => 1,
                'karyawan_id' => 2,
                'tanggal_input' => Carbon::now()->subDays(9),
                'catatan_kendala' => null,
                'hasil_tugas' => 'Selesai mengumpulkan dan membersihkan data penjualan dari berbagai sumber',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 1,
                'karyawan_id' => 2,
                'tanggal_input' => Carbon::now()->subDays(6),
                'catatan_kendala' => 'Ada beberapa data yang tidak konsisten, perlu validasi ulang',
                'hasil_tugas' => 'Melakukan analisis statistik deskriptif dan identifikasi pattern',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 1,
                'karyawan_id' => 2,
                'tanggal_input' => Carbon::now()->subDays(2),
                'catatan_kendala' => null,
                'hasil_tugas' => 'Membuat visualisasi data menggunakan Python (matplotlib dan seaborn)',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 2,
                'karyawan_id' => 3,
                'tanggal_input' => Carbon::now()->subDays(4),
                'catatan_kendala' => null,
                'hasil_tugas' => 'Review 50% transaksi, semua sesuai dengan bukti pendukung',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 2,
                'karyawan_id' => 3,
                'tanggal_input' => Carbon::now()->subDays(1),
                'catatan_kendala' => 'Menemukan 3 transaksi yang perlu klarifikasi dengan bagian operasional',
                'hasil_tugas' => 'Lanjut review transaksi, menemukan beberapa item yang perlu follow up',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 3,
                'karyawan_id' => 4,
                'tanggal_input' => Carbon::now()->subDays(14),
                'catatan_kendala' => null,
                'hasil_tugas' => 'Riset kompetitor dan trend desain terkini',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 3,
                'karyawan_id' => 4,
                'tanggal_input' => Carbon::now()->subDays(10),
                'catatan_kendala' => null,
                'hasil_tugas' => 'Membuat wireframe dan mockup awal',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 3,
                'karyawan_id' => 4,
                'tanggal_input' => Carbon::now()->subDays(5),
                'catatan_kendala' => 'Revisi dari mentor untuk penyesuaian warna brand',
                'hasil_tugas' => 'Finalisasi desain dengan 3 variasi warna',
                'status_progres' => 'Selesai',
            ],
            [
                'tugas_id' => 5,
                'karyawan_id' => 3,
                'tanggal_input' => Carbon::now()->subDays(18),
                'catatan_kendala' => null,
                'hasil_tugas' => 'Download dan review laporan bank',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 5,
                'karyawan_id' => 3,
                'tanggal_input' => Carbon::now()->subDays(15),
                'catatan_kendala' => 'Ditemukan selisih Rp 500.000, sedang investigasi',
                'hasil_tugas' => 'Matching transaksi satu per satu',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 5,
                'karyawan_id' => 3,
                'tanggal_input' => Carbon::now()->subDays(10),
                'catatan_kendala' => null,
                'hasil_tugas' => 'Selisih sudah ditemukan (biaya admin yang belum dicatat), buat jurnal penyesuaian',
                'status_progres' => 'Selesai',
            ],
            [
                'tugas_id' => 6,
                'karyawan_id' => 4,
                'tanggal_input' => Carbon::now()->subDays(2),
                'catatan_kendala' => null,
                'hasil_tugas' => 'Selesai membuat wireframe untuk 10 screen utama',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 6,
                'karyawan_id' => 4,
                'tanggal_input' => Carbon::now(),
                'catatan_kendala' => null,
                'hasil_tugas' => 'Mulai desain high-fidelity untuk screen login dan dashboard',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 8,
                'karyawan_id' => 3,
                'tanggal_input' => Carbon::now()->subDays(7),
                'catatan_kendala' => null,
                'hasil_tugas' => 'Analisis budget tahun 2023 dan identifikasi area improvement',
                'status_progres' => 'Progres',
            ],
            [
                'tugas_id' => 8,
                'karyawan_id' => 3,
                'tanggal_input' => Carbon::now()->subDays(3),
                'catatan_kendala' => 'Menunggu input dari departemen IT untuk budget teknologi',
                'hasil_tugas' => 'Draft budget untuk departemen Finance dan HR sudah selesai',
                'status_progres' => 'Progres',
            ],
        ];

        foreach ($aktivitas as $data) {
            Aktivitas::create($data);
        }
    }
}
