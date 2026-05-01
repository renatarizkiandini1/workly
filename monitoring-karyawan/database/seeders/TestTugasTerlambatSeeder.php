<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tugas;
use App\Models\User;
use Carbon\Carbon;

class TestTugasTerlambatSeeder extends Seeder
{
    public function run(): void
    {
        $mentor = User::where('role', 'Mentor')->first();
        $karyawan = User::where('role', 'Karyawan')->first();

        if (!$mentor || !$karyawan) {
            echo "User mentor atau karyawan tidak ditemukan!\n";
            return;
        }

        // Tugas 1: Sudah submit terlambat (untuk test warning)
        $tugas1 = Tugas::create([
            'mentor_id' => $mentor->user_id,
            'karyawan_id' => $karyawan->user_id,
            'judul_tugas' => 'Test Tugas Terlambat - Sudah Submit',
            'deskripsi_tugas' => 'Tugas ini untuk testing warning keterlambatan - sudah dikumpulkan terlambat.',
            'tanggal_mulai' => Carbon::now()->subDays(10)->toDateString(),
            'tanggal_selesai' => Carbon::now()->subDays(3)->toDateString(),
            'deadline' => Carbon::now()->subDays(5), // Deadline 5 hari lalu
            'prioritas' => 'Normal',
            'instruksi' => ['Test instruksi 1', 'Test instruksi 2'],
            'workflow_status' => 'Submitted',
            'status' => 'Menunggu Review',
            'progres' => 100,
            'catatan_karyawan' => 'Tugas sudah selesai, maaf terlambat submit.',
            'project_file' => 'test_project_late.zip',
            'acknowledged_at' => Carbon::now()->subDays(9),
            'started_at' => Carbon::now()->subDays(8),
            'submitted_at' => Carbon::now()->subDays(2), // Submit 2 hari lalu (3 hari setelah deadline)
            'tanggal_submit' => Carbon::now()->subDays(2),
            'elapsed_time' => 14400,
            'is_late' => true,
            'days_late' => 3, // 3 hari terlambat
        ]);

        // Tugas 2: Deadline sudah lewat tapi belum submit
        $tugas2 = Tugas::create([
            'mentor_id' => $mentor->user_id,
            'karyawan_id' => $karyawan->user_id,
            'judul_tugas' => 'Test Tugas Terlambat - Belum Submit',
            'deskripsi_tugas' => 'Tugas ini untuk testing warning keterlambatan - deadline sudah lewat tapi belum submit.',
            'tanggal_mulai' => Carbon::now()->subDays(8)->toDateString(),
            'tanggal_selesai' => Carbon::now()->subDays(2)->toDateString(),
            'deadline' => Carbon::now()->subDays(3), // Deadline 3 hari lalu
            'prioritas' => 'Tinggi',
            'instruksi' => ['Test instruksi 1', 'Test instruksi 2'],
            'workflow_status' => 'In Progress',
            'status' => 'Progres',
            'progres' => 75,
            'catatan_karyawan' => 'Masih mengerjakan, hampir selesai.',
            'acknowledged_at' => Carbon::now()->subDays(7),
            'started_at' => Carbon::now()->subDays(6),
            'elapsed_time' => 10800,
            'is_late' => false, // Belum submit jadi belum dianggap late
            'days_late' => 0,
        ]);

        // Tugas 3: Normal (belum deadline)
        $tugas3 = Tugas::create([
            'mentor_id' => $mentor->user_id,
            'karyawan_id' => $karyawan->user_id,
            'judul_tugas' => 'Test Tugas Normal',
            'deskripsi_tugas' => 'Tugas normal untuk perbandingan - deadline masih lama.',
            'tanggal_mulai' => Carbon::now()->subDays(2)->toDateString(),
            'tanggal_selesai' => Carbon::now()->addDays(5)->toDateString(),
            'deadline' => Carbon::now()->addDays(5), // Deadline 5 hari lagi
            'prioritas' => 'Normal',
            'instruksi' => ['Test instruksi 1', 'Test instruksi 2'],
            'workflow_status' => 'In Progress',
            'status' => 'Progres',
            'progres' => 40,
            'catatan_karyawan' => 'Sedang mengerjakan dengan baik.',
            'acknowledged_at' => Carbon::now()->subDays(1),
            'started_at' => Carbon::now()->subDays(1),
            'elapsed_time' => 7200,
            'is_late' => false,
            'days_late' => 0,
        ]);

        echo "✅ Test tugas berhasil dibuat!\n";
        echo "- Tugas 1 (ID: {$tugas1->tugas_id}): Sudah submit terlambat 3 hari\n";
        echo "- Tugas 2 (ID: {$tugas2->tugas_id}): Deadline lewat 3 hari, belum submit\n";
        echo "- Tugas 3 (ID: {$tugas3->tugas_id}): Normal, deadline masih 5 hari\n";
        echo "\nTest endpoint:\n";
        echo "GET /api/tugas/{$tugas1->tugas_id} - Harus ada warning 'Dikumpulkan Terlambat'\n";
        echo "GET /api/tugas/{$tugas2->tugas_id} - Harus ada warning 'Deadline Terlewat'\n";
        echo "GET /api/tugas/{$tugas3->tugas_id} - Tidak ada warning\n";
    }
}