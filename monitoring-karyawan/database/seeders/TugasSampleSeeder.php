<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tugas;
use App\Models\User;
use App\Models\TugasProgress;
use Carbon\Carbon;

class TugasSampleSeeder extends Seeder
{
    public function run(): void
    {
        $mentor = User::where('role', 'Mentor')->first();
        $karyawan = User::where('role', 'Karyawan')->first();

        if (!$mentor || !$karyawan) {
            echo "User mentor atau karyawan tidak ditemukan!\n";
            return;
        }

        // Tugas 1: Sudah selesai dengan project file
        $tugas1 = Tugas::create([
            'mentor_id' => $mentor->user_id,
            'karyawan_id' => $karyawan->user_id,
            'judul_tugas' => 'Membuat Website E-Commerce',
            'deskripsi_tugas' => 'Membuat website e-commerce dengan fitur keranjang belanja, pembayaran, dan manajemen produk.',
            'tanggal_mulai' => Carbon::now()->subDays(10)->toDateString(),
            'tanggal_selesai' => Carbon::now()->addDays(5)->toDateString(),
            'deadline' => Carbon::now()->addDays(5),
            'prioritas' => 'Tinggi',
            'instruksi' => [
                'Buat desain UI/UX untuk halaman utama',
                'Implementasi fitur keranjang belanja',
                'Integrasi payment gateway',
                'Testing dan debugging',
                'Deploy ke server'
            ],
            'workflow_status' => 'Completed',
            'status' => 'Selesai',
            'progres' => 100,
            'catatan_karyawan' => 'Website e-commerce telah selesai dibuat dengan semua fitur yang diminta. Sudah dilakukan testing dan deploy ke server.',
            'catatan_mentor' => 'Excellent work! Website berfungsi dengan baik dan sesuai requirements.',
            'project_file' => 'ecommerce_project_final.zip',
            'skor' => 95,
            'acknowledged_at' => Carbon::now()->subDays(9),
            'started_at' => Carbon::now()->subDays(8),
            'submitted_at' => Carbon::now()->subDays(2),
            'reviewed_at' => Carbon::now()->subDays(1),
            'completed_at' => Carbon::now()->subDays(1),
            'elapsed_time' => 28800, // 8 jam
        ]);

        // Tugas 2: Sedang menunggu review dengan project file
        $tugas2 = Tugas::create([
            'mentor_id' => $mentor->user_id,
            'karyawan_id' => $karyawan->user_id,
            'judul_tugas' => 'Aplikasi Mobile Inventory',
            'deskripsi_tugas' => 'Membuat aplikasi mobile untuk manajemen inventory dengan fitur scan barcode.',
            'tanggal_mulai' => Carbon::now()->subDays(7)->toDateString(),
            'tanggal_selesai' => Carbon::now()->addDays(3)->toDateString(),
            'deadline' => Carbon::now()->addDays(3),
            'prioritas' => 'Normal',
            'instruksi' => [
                'Setup project React Native',
                'Implementasi fitur scan barcode',
                'Buat database inventory',
                'Implementasi CRUD inventory',
                'Testing aplikasi'
            ],
            'workflow_status' => 'Submitted',
            'status' => 'Menunggu Review',
            'progres' => 100,
            'catatan_karyawan' => 'Aplikasi mobile inventory sudah selesai dengan fitur scan barcode dan CRUD inventory. Sudah dilakukan testing pada device Android.',
            'project_file' => 'inventory_mobile_app.zip',
            'acknowledged_at' => Carbon::now()->subDays(6),
            'started_at' => Carbon::now()->subDays(5),
            'submitted_at' => Carbon::now()->subHours(6),
            'elapsed_time' => 21600, // 6 jam
        ]);

        // Tugas 3: Sedang dalam progress (belum ada project file)
        $tugas3 = Tugas::create([
            'mentor_id' => $mentor->user_id,
            'karyawan_id' => $karyawan->user_id,
            'judul_tugas' => 'Dashboard Analytics',
            'deskripsi_tugas' => 'Membuat dashboard analytics untuk monitoring performa bisnis dengan chart dan grafik.',
            'tanggal_mulai' => Carbon::now()->subDays(3)->toDateString(),
            'tanggal_selesai' => Carbon::now()->addDays(7)->toDateString(),
            'deadline' => Carbon::now()->addDays(7),
            'prioritas' => 'Normal',
            'instruksi' => [
                'Setup project dashboard',
                'Implementasi chart dan grafik',
                'Integrasi dengan database',
                'Buat fitur filter data',
                'Responsive design'
            ],
            'workflow_status' => 'In Progress',
            'status' => 'Progres',
            'progres' => 60,
            'catatan_karyawan' => 'Sedang mengerjakan implementasi chart dan grafik. Progress saat ini 60%.',
            'acknowledged_at' => Carbon::now()->subDays(2),
            'started_at' => Carbon::now()->subDays(2),
            'elapsed_time' => 14400, // 4 jam
        ]);

        // Buat progress harian untuk tugas yang sudah selesai
        TugasProgress::create([
            'tugas_id' => $tugas1->tugas_id,
            'hari_ke' => 1,
            'catatan' => 'Mulai membuat desain UI/UX untuk halaman utama',
            'bukti_file' => 'design_mockup_day1.png',
            'progress_persen' => 20,
            'elapsed_time' => 3600,
            'checklist_selesai' => [0]
        ]);

        TugasProgress::create([
            'tugas_id' => $tugas1->tugas_id,
            'hari_ke' => 2,
            'catatan' => 'Implementasi fitur keranjang belanja dan halaman produk',
            'bukti_file' => 'shopping_cart_progress.png',
            'progress_persen' => 50,
            'elapsed_time' => 7200,
            'checklist_selesai' => [0, 1]
        ]);

        TugasProgress::create([
            'tugas_id' => $tugas1->tugas_id,
            'hari_ke' => 3,
            'catatan' => 'Integrasi payment gateway dan testing pembayaran',
            'bukti_file' => 'payment_integration.png',
            'progress_persen' => 80,
            'elapsed_time' => 10800,
            'checklist_selesai' => [0, 1, 2]
        ]);

        TugasProgress::create([
            'tugas_id' => $tugas1->tugas_id,
            'hari_ke' => 4,
            'catatan' => 'Testing lengkap dan deploy ke server production',
            'bukti_file' => 'deployment_success.png',
            'progress_persen' => 100,
            'elapsed_time' => 14400,
            'checklist_selesai' => [0, 1, 2, 3, 4]
        ]);

        // Progress untuk tugas yang sedang menunggu review
        TugasProgress::create([
            'tugas_id' => $tugas2->tugas_id,
            'hari_ke' => 1,
            'catatan' => 'Setup project React Native dan konfigurasi awal',
            'bukti_file' => 'react_native_setup.png',
            'progress_persen' => 25,
            'elapsed_time' => 3600,
            'checklist_selesai' => [0]
        ]);

        TugasProgress::create([
            'tugas_id' => $tugas2->tugas_id,
            'hari_ke' => 2,
            'catatan' => 'Implementasi fitur scan barcode dan testing',
            'bukti_file' => 'barcode_scanner.png',
            'progress_persen' => 60,
            'elapsed_time' => 7200,
            'checklist_selesai' => [0, 1]
        ]);

        TugasProgress::create([
            'tugas_id' => $tugas2->tugas_id,
            'hari_ke' => 3,
            'catatan' => 'Selesai implementasi CRUD inventory dan testing aplikasi',
            'bukti_file' => 'inventory_crud_complete.png',
            'progress_persen' => 100,
            'elapsed_time' => 10800,
            'checklist_selesai' => [0, 1, 2, 3, 4]
        ]);

        // Progress untuk tugas yang sedang dikerjakan
        TugasProgress::create([
            'tugas_id' => $tugas3->tugas_id,
            'hari_ke' => 1,
            'catatan' => 'Setup project dashboard dan konfigurasi chart library',
            'bukti_file' => 'dashboard_setup.png',
            'progress_persen' => 30,
            'elapsed_time' => 3600,
            'checklist_selesai' => [0]
        ]);

        TugasProgress::create([
            'tugas_id' => $tugas3->tugas_id,
            'hari_ke' => 2,
            'catatan' => 'Progress implementasi chart dan grafik, masih dalam pengembangan',
            'bukti_file' => 'chart_progress.png',
            'progress_persen' => 60,
            'elapsed_time' => 7200,
            'checklist_selesai' => [0, 1]
        ]);

        echo "Sample tugas data berhasil dibuat!\n";
        echo "- Tugas 1: Selesai dengan project file\n";
        echo "- Tugas 2: Menunggu review dengan project file\n";
        echo "- Tugas 3: Sedang dikerjakan (belum ada project file)\n";
    }
}