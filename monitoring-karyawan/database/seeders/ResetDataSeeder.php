<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ResetDataSeeder extends Seeder
{
    public function run(): void
    {
        // Matikan foreign key check sementara
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');

        // Hapus semua data transaksi
        DB::table('clarification_history')->truncate();
        DB::table('tugas_progress')->truncate();
        DB::table('aktivitas')->truncate();
        DB::table('tugas')->truncate();

        // Nyalakan kembali foreign key check
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $this->command->info('Semua data tugas, progress, klarifikasi, dan aktivitas berhasil dihapus.');
        $this->command->info('Data user (mentor & karyawan) tetap dipertahankan.');
    }
}
